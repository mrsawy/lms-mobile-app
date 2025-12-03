import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { AuthResponse, User } from '@/lib/types/user.interface';

const isWeb = Platform.OS === 'web';

export interface AuthState {
  isLoggedIn: boolean;
  token: string | null;
  user: User | null;

  shouldCreateAccount: boolean;
  hasCompletedOnboarding: boolean;
  isVip: boolean;
  _hasHydrated: boolean;

  // METHODS
  setAuth: (data: AuthResponse) => void;
  logOut: () => void;
  completeOnboarding: () => void;
  resetOnboarding: () => void;
  setHasHydrated: (value: boolean) => void;
}

export const useAuthStore = create(
  persist<AuthState>(
    (set) => ({
      // DEFAULT STATE
      isLoggedIn: false,
      token: null,
      user: null,

      shouldCreateAccount: false,
      hasCompletedOnboarding: false,
      isVip: false,
      _hasHydrated: false,

      // SET AUTH DATA AFTER LOGIN
      setAuth: (data: AuthResponse) => {
        set(() => ({
          token: data.access_token,
          user: data.user,
          isLoggedIn: true,
        }));
      },

      // LOGOUT
      logOut: () => {
        set(() => ({
          isLoggedIn: false,
          token: null,
          user: null,
          isVip: false,
        }));
      },

      completeOnboarding: () => {
        set(() => ({
          hasCompletedOnboarding: true,
        }));
      },

      resetOnboarding: () => {
        set(() => ({
          hasCompletedOnboarding: false,
        }));
      },

      setHasHydrated: (value: boolean) => {
        set(() => ({
          _hasHydrated: value,
        }));
      },
    }),

    {
      name: 'auth-store',
      storage: isWeb
        ? createJSONStorage(() => localStorage)
        : createJSONStorage(() => ({
            setItem: (key: string, value: string) =>
              SecureStore.setItemAsync(key, value),
            getItem: (key: string) => SecureStore.getItemAsync(key),
            removeItem: (key: string) => SecureStore.deleteItemAsync(key),
          })),
      onRehydrateStorage: () => {
        return (state) => {
          state?.setHasHydrated(true);
        };
      },
    }
  )
);
