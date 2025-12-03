// Redesigned CourseCard.tsx using full ICourse data (pricing, stats, instructor, categories, language, duration, objectives)

import React from 'react';
import { View, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { Text } from '@/components/atoms/text';
import { Badge } from '@/components/atoms/badge';
import { Card, CardContent, CardHeader } from '@/components/atoms/card';
import { Href, useRouter } from 'expo-router';
import { ICourse } from '@/lib/types/course/ICourse.interface';
import { BookOpen, Star, User, Users, Clock, Globe } from 'lucide-react-native';
import { cn, getFileFullUrl } from '@/lib/utils';
import { useColorScheme } from 'nativewind';
import { THEME } from '@/lib/theme';

const CourseCard = ({ course, className }: { course: ICourse; className?: string }) => {
  const { colorScheme } = useColorScheme();
  const isDarkMode = colorScheme === 'dark';

  const pricing = course.pricing?.MONTHLY || course.pricing?.YEARLY || course.pricing?.ONE_TIME;

  const priceLabel = course.isPaid
    ? pricing
      ? `${pricing.originalCurrency} ${pricing.originalPrice}`
      : 'N/A'
    : 'Free';

  const router = useRouter();

  const handlePress = () => {
    router.push({
      pathname: '/(tabs)/browse/[courseId]',
      params: { courseId: course._id },
    } as Href);
  };

  return (
    <Pressable
      className={cn(
        'mb-4 min-h-[400px] space-y-0 overflow-hidden rounded-xl border border-zinc-400',
        className
      )}
      onPress={handlePress}>
      <View className="rounded-none">
        {/* Thumbnail */}
        <View className="relative h-40 w-full overflow-hidden rounded-none border-0">
          <Image
            source={{
              uri: getFileFullUrl(course.thumbnailKey) || 'https://via.placeholder.com/300x160',
            }}
            contentFit="cover"
            cachePolicy="memory-disk"
            style={{
              width: '100%',
              height: '100%',
            }}
          />

          {/* Price Badge - Top Right */}
          <Badge
            variant={course.isPaid ? 'default' : 'secondary'}
            className="absolute right-3 top-3">
            <Text className="text-xs font-bold">{priceLabel}</Text>
          </Badge>

          {/* Categories - Bottom of Image */}
          {course.categories && course.categories.length > 0 && (
            <View className="absolute bottom-0 left-0 right-0 bg-black/40 px-1 py-2">
              <View className="flex-row flex-nowrap gap-2">
                {course.categories.slice(0, 2).map((category, index) => (
                  <Badge key={index} variant="secondary">
                    <Text className="text-[10px] text-black" numberOfLines={1}>
                      {category.name}
                    </Text>
                  </Badge>
                ))}
                {course.categories.length > 3 && (
                  <Badge variant="secondary" className="bg-white/90">
                    <Text className="text-xs text-black">+{course.categories.length - 3}</Text>
                  </Badge>
                )}
              </View>
            </View>
          )}
        </View>

        <CardHeader className="mt-2 px-1">
          <Text className="text-sm font-bold" numberOfLines={2}>
            {course.name}
          </Text>

          <View className="mt-1 flex-row gap-3">
            {course.language && (
              <View className="flex-row items-center">
                <Globe
                  color={isDarkMode ? THEME.dark.primary : THEME.light.primary}
                  size={14}
                  className="text-muted-foreground"
                />
                <Text className="ml-1 text-xs text-muted-foreground">{course.language}</Text>
              </View>
            )}

            {course.duration && (
              <View className="flex-row items-center">
                <Clock size={14} color={isDarkMode ? THEME.dark.primary : THEME.light.primary} />
                <Text className="ml-1 text-xs text-muted-foreground">{course.duration}</Text>
              </View>
            )}
          </View>
        </CardHeader>

        <CardContent className="m-0 px-2">
          {/* Description */}
          <Text className="mb-4 text-xs text-muted-foreground" numberOfLines={2}>
            {course.shortDescription || course.description}
          </Text>

          {/* Stats */}
          <View className="mb-3 flex-row gap-4">
            <View className="flex-row items-center">
              <Star
                size={14}
                className="text-yellow-500"
                fill="currentColor"
                color={isDarkMode ? THEME.dark.primary : THEME.light.primary}
              />
              <Text className="ml-1 text-xs text-muted-foreground">
                {course.stats?.averageRating?.toFixed(1) || '0.0'}
              </Text>
            </View>

            <View className="flex-row items-center">
              <Users size={14} color={isDarkMode ? THEME.dark.primary : THEME.light.primary} />
              <Text className="ml-1 text-xs text-muted-foreground">
                {course.stats?.totalEnrollments || 0}
              </Text>
            </View>

            <View className="flex-row items-center">
              <BookOpen
                size={14}
                // className="text-muted-foreground"
                color={isDarkMode ? THEME.dark.primary : THEME.light.primary}
              />
              <Text className="ml-1 text-xs text-muted-foreground">
                {course.modulesIds?.length || 0} modules
              </Text>
            </View>
          </View>

          {/* Instructor */}
          {course.instructor && (
            <View className="mb-3 flex-row items-center">
              <User
                size={14}
                // className={cn('text-muted-foreground', isDarkMode && 'text-primary')}
                color={isDarkMode ? THEME.dark.primary : THEME.light.primary}
              />
              <Text className="ms-1 text-xs text-muted-foreground" numberOfLines={1}>
                {course.instructor.firstName} {course.instructor.lastName}
              </Text>
            </View>
          )}

          {/* Learning objectives preview - Max 3 */}
          {course.learningObjectives?.length > 0 && (
            <View className="mb-3">
              <Text className="mb-1 text-sm font-semibold">What you'll learn:</Text>
              <View className="ml-2">
                {course.learningObjectives.slice(0, 3).map((obj, idx) => (
                  <Text key={idx} className="text-xs text-muted-foreground" numberOfLines={1}>
                    • {obj}
                  </Text>
                ))}
                {course.learningObjectives.length > 3 && (
                  <Text className="text-xs text-muted-foreground">
                    +{course.learningObjectives.length - 3} more
                  </Text>
                )}
              </View>
            </View>
          )}
        </CardContent>
      </View>
    </Pressable>
  );
};

export default CourseCard;
