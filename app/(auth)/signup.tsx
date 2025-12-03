import { View, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import React from 'react';
import { Image } from 'expo-image';
import { blurhash } from '@/lib/constants/blurhash';
import { SignupForm } from './__components/signup-form';

const signup = () => {
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 24, paddingBottom: 100 }}>
        <View className="items-center">
          <Image
            source={require('@/assets/images/3.png')}
            style={{ width: 250, height: 250 }}
            placeholder={{ blurhash }}
            contentFit="contain"
            transition={500}
          />
        </View>

        <SignupForm onSubmit={(data) => console.log(data)} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default signup;
