import { View, ScrollView, Pressable } from 'react-native';
import React from 'react';
import { Bell, Search, SlidersHorizontal, Layers, Percent } from 'lucide-react-native';
import { Text } from '@/components/atoms/text';
import { Input } from '@/components/atoms/input';
import { Button } from '@/components/atoms/button';
import { Card, CardContent } from '@/components/atoms/card';
import { useRouter } from 'expo-router';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/atoms/avatar';
import { Badge } from '@/components/atoms/badge';
import { Progress } from '@/components/atoms/progress';
import { useColorScheme } from 'nativewind';
import { cn } from '@/lib/utils';
import { Image } from 'expo-image';
import { blurhash } from '@/lib/constants/blurhash';

// Mock data
const myCourses = [
  {
    id: '1',
    title: 'Digital Circuit Full Course for Beginners',
    icon: '🎯',
    progress: 44,
    currentLesson: 'Lesson 3',
  },
  {
    id: '2',
    title: 'Digital Circuit Full Course for Beginners',
    icon: '🎯',
    progress: 44,
    currentLesson: 'Lesson 3',
  },
];

const popularCourses = [
  {
    id: '1',
    title: 'Digital Circuit Full Course',
    image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97',
    instructor: 'Sristi Dakshit',
    rating: 4,
    price: '₹2500',
    originalPrice: '₹5000',
  },
  {
    id: '2',
    title: 'Sanskrit Basics Full Course',
    image: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8',
    instructor: 'Sristi Dakshit',
    rating: 4,
    price: '₹2500',
    originalPrice: '₹5000',
  },
];

const Home = () => {
  const router = useRouter();
  const { colorScheme } = useColorScheme();
  const isDarkMode = colorScheme === 'dark';

  return (
    <ScrollView className="flex-1 pb-16">
      {/* Header */}
      <View className="px-6 pb-4 pt-12">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-3">
            <Avatar alt="User avatar" className="h-12 w-12">
              <AvatarImage source={{ uri: 'https://i.pravatar.cc/150?img=12' }} />
              <AvatarFallback>
                <Text>AX</Text>
              </AvatarFallback>
            </Avatar>
            <Text className="text-2xl font-bold">Hi, ALEX</Text>
          </View>

          <Pressable className="relative">
            <View className="rounded-full border border-border p-2">
              <Bell size={24} color={isDarkMode ? 'white' : 'black'} />
            </View>
            <View className="absolute -right-1 -top-1 h-5 w-5 items-center justify-center rounded-full bg-primary">
              <Text className="text-xs font-bold text-primary-foreground">4</Text>
            </View>
          </Pressable>
        </View>
      </View>

      {/* Search Bar */}
      <View className="px-6 pb-4">
        <View className="relative">
          <View className="absolute left-3 top-3 z-10">
            <Search size={20} className="text-muted-foreground" />
          </View>
          <Input placeholder="Search for.." className="pl-10 pr-12" />
          <Pressable className="absolute right-3 top-2.5">
            <SlidersHorizontal size={24} className="text-foreground" />
          </Pressable>
        </View>
      </View>

      {/* Promotional Banner */}
      <View className="px-6 pb-6">
        <Card className="overflow-hidden bg-primary">
          <CardContent className="p-6">
            <View className="flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-3xl font-bold text-primary-foreground">25% OFF*</Text>
                <Text className="mt-2 text-lg font-semibold text-primary-foreground">
                  Today's Special
                </Text>
                <Text className="mt-1 text-sm text-primary-foreground/90">
                  Get a Discount for Every{'\n'}Course Order only Valid for{'\n'}Today.!
                </Text>
              </View>
              <View className="rounded-full bg-primary-foreground/20 p-4">
                <Percent size={48} className="text-primary-foreground" strokeWidth={2.5} />
              </View>
            </View>
          </CardContent>
        </Card>
      </View>

      {/* My Courses Section */}
      <View className="pb-4">
        <View className="flex-row items-center justify-between px-6 pb-4">
          <Text className="text-xl font-bold">My Courses</Text>
          <Pressable onPress={() => router.push('/enrollments')}>
            <Text className="text-sm font-semibold text-primary">See All</Text>
          </Pressable>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="gap-4">
          {myCourses.map((course, index) => (
            <Pressable
              key={course.id}
              onPress={() => router.push(`/enrollments/${course.id}`)}
              className={cn(index > 0 ? 'ml-4' : 'ml-6')}>
              <Card className={cn('w-80', isDarkMode && 'bg-zinc-900/90')}>
                <CardContent className="p-4">
                  <View className="flex-row items-center gap-3 pb-3">
                    <View className="rounded-full bg-primary/10 p-3">
                      <Text className="text-2xl">{course.icon}</Text>
                    </View>
                    <Text className="flex-1 font-semibold">{course.title}</Text>
                  </View>

                  <View className="pb-3">
                    <Progress value={course.progress} className="h-2" />
                  </View>

                  <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center gap-2">
                      <Layers
                        size={16}
                        className="text-muted-foreground"
                        color={isDarkMode ? 'white' : 'black'}
                      />
                      <Text className="text-sm text-muted-foreground">{course.currentLesson}</Text>
                    </View>
                    <Badge className="rounded-full bg-primary px-4 py-1">
                      <Text className="font-semibold text-primary-foreground">
                        {course.progress}%
                      </Text>
                    </Badge>
                    <Button size="sm" className="rounded-full">
                      <Text className="font-semibold text-primary-foreground">Learn now</Text>
                    </Button>
                  </View>
                </CardContent>
              </Card>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Popular Courses Section */}
      <View className="px-6 pb-24">
        <View className="flex-row items-center justify-between pb-4">
          <Text className="text-xl font-bold">Popular Courses</Text>
          <Pressable>
            <Text className="text-sm font-semibold text-primary">See All</Text>
          </Pressable>
        </View>

        <View className="flex-row flex-wrap gap-2 pb-16">
          {popularCourses.map((course) => (
            <Card key={course.id} className={cn('w-[48%]', isDarkMode && 'bg-zinc-900/90')}>
              <CardContent className="p-0">
                <Image
                  source={course.image}
                  placeholder={{ blurhash }}
                  contentFit="contain"
                  transition={500}
                />
                <View className="p-3">
                  <View className="flex-row pb-2">
                    {[...Array(5)].map((_, i) => (
                      <Text key={i} className="text-sm">
                        {i < course.rating ? '⭐' : '☆'}
                      </Text>
                    ))}
                  </View>

                  <View className="flex-row items-center gap-2 pb-2">
                    <Avatar alt="Instructor" className="h-6 w-6">
                      <AvatarImage source={{ uri: 'https://i.pravatar.cc/50?img=5' }} />
                      <AvatarFallback>
                        <Text className="text-xs">SD</Text>
                      </AvatarFallback>
                    </Avatar>
                    <Text className="text-xs text-muted-foreground">{course.instructor}</Text>
                  </View>

                  <Text className="pb-2 font-semibold" numberOfLines={2}>
                    {course.title}
                  </Text>

                  <View className="flex-row items-center gap-2">
                    <Text className="text-lg font-bold text-primary">{course.price}</Text>
                    <Text className="text-sm text-muted-foreground line-through">
                      {course.originalPrice}
                    </Text>
                  </View>
                </View>
              </CardContent>
            </Card>
          ))}
        </View>
      </View>
    </ScrollView>
  );
};

export default Home;
