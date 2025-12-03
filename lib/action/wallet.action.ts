import api from '../axios';
import { useAuthStore } from '../store/auth.store';
import { IWallet } from '../types/wallet.interface';

export async function fetchWallet(): Promise<IWallet> {
  const response = await api.get<IWallet>(`${process.env.EXPO_PUBLIC_API_URL}/wallet`, {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${useAuthStore.getState().token}`,
    },
  });
  return response.data;
}
