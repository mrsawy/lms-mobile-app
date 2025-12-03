import React from 'react';
import { Stack } from 'expo-router';
import ToggleTheme from '@/components/molecules/theme-toggle';
const AuthLayout = () => {
  return <Stack screenOptions={{ headerRight: () => <ToggleTheme /> }} />;
};

export default AuthLayout;
