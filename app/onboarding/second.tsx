import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import React from 'react';
import { blurhash } from '@/lib/constants/blurhash';
import { Link, Stack } from 'expo-router';
import { Button } from '@/components/atoms/button';
import { PaginationDots } from '@/components/atoms/PaginationDots';

const SecondOnBoarding = () => {
  return (
    <View className="flex flex-1 items-center justify-center gap-5">
      <Stack.Screen options={{ title: 'Second OnBoarding' }} />
      <Image
        source={require('@/assets/images/@@!!121.png')}
        style={styles.image}
        // placeholder={{ blurhash }}
        contentFit="contain"
        transition={1000}
      />
      <Text className="text-center text-4xl font-bold">Text For the Second OnBoarding</Text>
      <Link href="/onboarding/final" asChild>
        <Button className="h-auto">
          <Text className="text-2xl text-secondary">Continue</Text>
        </Button>
      </Link>
      <PaginationDots currentIndex={1} totalPages={3} />
    </View>
  );
};

const styles = StyleSheet.create({
  image: {
    width: 350,
    height: 350,
  },
});

export default SecondOnBoarding;
