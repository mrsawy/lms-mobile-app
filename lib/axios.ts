import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { API_URL } from './constants/server';

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor - must be async to await the token
api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('token'); // ← await here!
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor (handle errors globally)
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    // ← make async if you want to await deleteItemAsync
    if (error.response?.status === 401) {
      await SecureStore.deleteItemAsync('token');
      throw new Error('Unauthorized. Please log in again.');
    }
    return Promise.reject(error);
  }
);

export default api;
