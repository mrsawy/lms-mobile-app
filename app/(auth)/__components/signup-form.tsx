import React, { useState } from 'react';
import { View, Pressable } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Text } from '@/components/atoms/text';
import { Input } from '@/components/atoms/input';
import { Button } from '@/components/atoms/button';
import { Label } from '@/components/atoms/label';
import { Eye, EyeOff } from 'lucide-react-native';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/atoms/select';
import RNPickerSelect from 'react-native-picker-select';

import { signupSchema, SignupSchema } from '@/lib/schema/auth.schema';
import { UserMainRoles } from '@/lib/constants/userRole.enum';
import { Country } from '@/lib/constants/country.enum';
import { useColorScheme } from 'nativewind';
import PasswordInput from '@/components/molecules/password-input';

interface SignupFormProps {
  onSubmit: (data: SignupSchema) => void | Promise<void>;
  isLoading?: boolean;
}

export function SignupForm({ onSubmit, isLoading = false }: SignupFormProps) {

  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<SignupSchema>({
    resolver: yupResolver(signupSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      username: '',
      phoneNumber: '',
      country: undefined,
      password: '',
      confirmPassword: '',
      roleName: UserMainRoles.STUDENT,
    },
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const countryValue = watch('country');
  const roleValue = watch('roleName');

  return (
    <View className="gap-6 pb-8">
      <View className="gap-2">
        <Text className="text-3xl font-bold">Create Account</Text>
        <Text className="text-muted-foreground">Fill in your details to get started</Text>
      </View>

      <View className="gap-4">
        {/* First Name */}
        <View className="gap-2">
          <Label nativeID="firstName">First Name</Label>
          <Controller
            control={control}
            name="firstName"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                placeholder="Enter your first name"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                autoCapitalize="words"
                aria-labelledby="firstName"
                aria-errormessage="firstName-error"
              />
            )}
          />
          {errors.firstName && (
            <Text className="text-sm text-destructive" nativeID="firstName-error">
              {errors.firstName.message}
            </Text>
          )}
        </View>

        {/* Last Name */}
        <View className="gap-2">
          <Label nativeID="lastName">Last Name</Label>
          <Controller
            control={control}
            name="lastName"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                placeholder="Enter your last name"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                autoCapitalize="words"
                aria-labelledby="lastName"
                aria-errormessage="lastName-error"
              />
            )}
          />
          {errors.lastName && (
            <Text className="text-sm text-destructive" nativeID="lastName-error">
              {errors.lastName.message}
            </Text>
          )}
        </View>

        {/* Email */}
        <View className="gap-2">
          <Label nativeID="email">Email</Label>
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                placeholder="Enter your email"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                autoCapitalize="none"
                keyboardType="email-address"
                aria-labelledby="email"
                aria-errormessage="email-error"
              />
            )}
          />
          {errors.email && (
            <Text className="text-sm text-destructive" nativeID="email-error">
              {errors.email.message}
            </Text>
          )}
        </View>

        {/* Username */}
        <View className="gap-2">
          <Label nativeID="username">Username</Label>
          <Controller
            control={control}
            name="username"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                placeholder="Choose a username"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                autoCapitalize="none"
                aria-labelledby="username"
                aria-errormessage="username-error"
              />
            )}
          />
          {errors.username && (
            <Text className="text-sm text-destructive" nativeID="username-error">
              {errors.username.message}
            </Text>
          )}
        </View>

        {/* Phone Number */}
        <View className="gap-2">
          <Label nativeID="phoneNumber">Phone Number</Label>
          <Controller
            control={control}
            name="phoneNumber"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                placeholder="+1234567890"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                keyboardType="phone-pad"
                aria-labelledby="phoneNumber"
                aria-errormessage="phoneNumber-error"
              />
            )}
          />
          {errors.phoneNumber && (
            <Text className="text-sm text-destructive" nativeID="phoneNumber-error">
              {errors.phoneNumber.message}
            </Text>
          )}
        </View>

        {/* Country */}
        <View className="gap-2">
          <Label nativeID="country">Country</Label>
          <Controller
            control={control}
            name="country"
            render={({ field: { onChange } }) => (
              <Select
                value={
                  countryValue
                    ? {
                        value: countryValue,
                        label:
                          Object.keys(Country).find(
                            (k) => Country[k as keyof typeof Country] === countryValue
                          ) || '',
                      }
                    : undefined
                }
                onValueChange={(option) => {
                  if (option) {
                    onChange(option.value);
                  }
                }}>
                <SelectTrigger className="w-full">
                  <SelectValue
                    className="native:text-lg text-sm text-foreground"
                    placeholder="Select your country"
                  />
                </SelectTrigger>
                <SelectContent className="w-full">
                  <SelectGroup>
                    {Object.entries(Country).map(([key, val]) => (
                      <SelectItem key={val} value={val} label={key}>
                        <Text>{key}</Text>
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            )}
          />
          {errors.country && (
            <Text className="text-sm text-destructive" nativeID="country-error">
              {errors.country.message}
            </Text>
          )}
        </View>

        {/* Role */}
        <View className="gap-2">
          <Label nativeID="roleName">Role</Label>
          <Controller
            control={control}
            name="roleName"
            render={({ field: { onChange } }) => (
              <Select
                value={roleValue ? { value: roleValue, label: roleValue } : undefined}
                onValueChange={(option) => {
                  if (option) {
                    onChange(option.value);
                  }
                }}>
                <SelectTrigger className="w-full">
                  <SelectValue
                    className="native:text-lg text-sm text-foreground"
                    placeholder="Select your Role"
                  />
                </SelectTrigger>
                <SelectContent className="w-full">
                  <SelectGroup>
                    {Object.entries(UserMainRoles).map(([key, val]) => (
                      <SelectItem key={val} value={val} label={key}>
                        <Text>{key}</Text>
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            )}
          />
          {errors.roleName && (
            <Text className="text-sm text-destructive" nativeID="roleName-error">
              {errors.roleName.message}
            </Text>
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
                <PasswordInput
                  placeholder="Create a password"
                  value={value}
                  onChange={onChange}
                  onBlur={onBlur}
                />
              )}
            />
          </View>
          {errors.password && (
            <Text className="text-sm text-destructive" nativeID="password-error">
              {errors.password.message}
            </Text>
          )}
        </View>

        {/* Confirm Password */}
        <View className="gap-2">
          <Label nativeID="confirmPassword">Confirm Password</Label>
          <View className="relative">
            <Controller
              control={control}
              name="confirmPassword"
              render={({ field: { onChange, onBlur, value } }) => (
                <PasswordInput
                  placeholder="Confirm your password"
                  value={value}
                  onChange={onChange}
                  onBlur={onBlur}
                />
              )}
            />
          </View>
          {errors.confirmPassword && (
            <Text className="text-sm text-destructive" nativeID="confirmPassword-error">
              {errors.confirmPassword.message}
            </Text>
          )}
        </View>

        {/* Submit Button */}
        <Button onPress={handleSubmit(onSubmit)} disabled={isLoading} className="mt-4">
          <Text className="font-semibold">{isLoading ? 'Creating Account...' : 'Sign Up'}</Text>
        </Button>
      </View>
    </View>
  );
}
