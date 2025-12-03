import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import React from 'react';
import { blurhash } from '@/lib/constants/blurhash';
import { Link, Stack, useRouter } from 'expo-router';
import { Button } from '@/components/atoms/button';
import { PaginationDots } from '@/components/atoms/PaginationDots';
import { useAuthStore } from '@/lib/store/auth.store';

const FinalOnBoarding = () => {
  const router = useRouter();
  const { completeOnboarding } = useAuthStore();
  return (
    <View className="flex flex-1 items-center justify-center gap-5">
      <Stack.Screen options={{ title: 'Final OnBoarding' }} />
      <Image
        source={require('@/assets/images/#@#@.png')}
        style={styles.image}
        // placeholder={{ blurhash }}
        contentFit="contain"
        transition={1000}
      />
      <Text className="text-center text-4xl font-bold">Text For the Final OnBoarding</Text>

      <Button
        className="h-auto"
        onPress={() => {
          completeOnboarding();
          router.replace('/login');
        }}>
        <Text className="text-2xl text-secondary">finish</Text>
      </Button>

      <PaginationDots currentIndex={2} totalPages={3} />
    </View>
  );
};

const styles = StyleSheet.create({
  image: {
    width: 350,
    height: 350,
  },
});

export default FinalOnBoarding;
