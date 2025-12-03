import { View, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import React from 'react';
import LoginForm from './__components/login-form';
import { Image } from 'expo-image';
import { blurhash } from '@/lib/constants/blurhash';
import api from '@/lib/axios';
import useGeneralStore from '@/lib/store/general.store';
import { Toast } from 'toastify-react-native';
import { AuthResponse } from '@/lib/types/user.interface';
import { useAuthStore } from '@/lib/store/auth.store';

const login = () => {
  const { setAuth } = useAuthStore();

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 24, paddingBottom: 100 }}>
        <View className="mb-6 items-center">
          <Image
            source={require('@/assets/images/3.png')}
            style={{ width: 250, height: 250 }}
            placeholder={{ blurhash }}
            contentFit="contain"
            transition={500}
          />
        </View>

        <LoginForm
          onSubmit={async (data) => {
            try {
              useGeneralStore.setState({ generalIsLoading: true });
              const response = await api.post<AuthResponse>('/auth/login', data);
              const result = response.data;
              // SAVE TOKEN + USER TO STORE
              setAuth(result);

              Toast.success('Login successful!');
            } catch (error) {
              console.error('Login error:', error);
              Toast.error('Login failed. Please check your credentials and try again.');
            } finally {
              useGeneralStore.setState({ generalIsLoading: false });
            }
          }}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default login;
