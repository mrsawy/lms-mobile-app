import React, { useState } from 'react';
import { View, Pressable } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Text } from '@/components/atoms/text';
import { Input } from '@/components/atoms/input';
import { Button } from '@/components/atoms/button';
import { Label } from '@/components/atoms/label';
import { loginSchema, LoginSchema } from '@/lib/schema/auth.schema';
import { Eye, EyeOff } from 'lucide-react-native';
import { Link } from 'expo-router';

interface LoginFormProps {
  onSubmit: (data: LoginSchema) => void | Promise<void>;
  isLoading?: boolean;
}

export default function LoginForm({ onSubmit, isLoading = false }: LoginFormProps) {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginSchema>({
    resolver: yupResolver(loginSchema),
    defaultValues: { identifier: '', password: '' },
  });

  const [showPassword, setShowPassword] = useState(false);

  return (
    <View className="gap-6 pb-10">
      <View className="items-center gap-2">
        <Text className="text-3xl font-bold">Welcome Back</Text>
        <Text className="text-muted-foreground">Sign in to your account to continue</Text>
      </View>

      <View className="gap-4">
        {/* Identifier */}
        <View className="gap-2">
          <Label nativeID="identifier">Username, Email or Phone</Label>
          <Controller
            control={control}
            name="identifier"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                placeholder="Enter username, email or phone"
                onChangeText={onChange}
                onBlur={onBlur}
                value={value}
                autoCapitalize="none"
              />
            )}
          />
          {errors.identifier && (
            <Text className="text-sm text-destructive">{errors.identifier.message}</Text>
          )}
        </View>

        {/* Password */}
        <View className="gap-2">
          <Label nativeID="password">Password</Label>
          <View className="relative">
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  placeholder="Enter your password"
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  onChangeText={onChange}
                  onBlur={onBlur}
                  value={value}
                  style={{ paddingRight: 48 }}
                />
              )}
            />

            <Pressable
              onPress={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2"
              style={{ transform: [{ translateY: -10 }] }}>
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </Pressable>
          </View>

          {errors.password && (
            <Text className="text-sm text-destructive">{errors.password.message}</Text>
          )}
        </View>

        <Text className="text-start text-sm">
          Don't have an account?{" "}
          <Link href="/(auth)/signup">
            <Text className="px-1 text-primary">Signup</Text>
          </Link>
        </Text>

        <Button className="mt-9" onPress={handleSubmit(onSubmit)} disabled={!!isLoading}>
          <Text className="font-semibold">{isLoading ? 'Signing in...' : 'Sign In'}</Text>
        </Button>
      </View>
    </View>
  );
}
