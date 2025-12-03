import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import React from 'react';
import { blurhash } from '@/lib/constants/blurhash';
import { Link, Stack } from 'expo-router';
import { Button } from '@/components/atoms/button';
import { PaginationDots } from '@/components/atoms/PaginationDots';

const FirstOnBoarding = () => {
  return (
    <View className="flex flex-1 items-center justify-center gap-5">
      <Stack.Screen options={{ title: 'First OnBoarding' }} />
      <Image
        source={require('@/assets/images/!!@@33.png')}
        style={styles.image}
        placeholder={{ blurhash }}
        contentFit="cover"
        transition={1000}
      />
      <Text className="text-center text-4xl font-bold">Text For the first OnBoarding</Text>
      <Link href="/onboarding/second" asChild>
        <Button className="h-auto">
          <Text className="text-2xl text-secondary">Continue</Text>
        </Button>
      </Link>


      <PaginationDots currentIndex={0} totalPages={3} />
    </View>
  );
};

const styles = StyleSheet.create({
  image: {
    width: 350,
    height: 350,
  },
});

export default FirstOnBoarding;
