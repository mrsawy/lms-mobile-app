import React, { useState } from 'react';
import { View, ScrollView, Pressable, ActivityIndicator } from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Text } from '@/components/atoms/text';
import { Badge } from '@/components/atoms/badge';
import { Card, CardContent, CardHeader } from '@/components/atoms/card';
import { Button } from '@/components/atoms/button';
import {
  BookOpen,
  Star,
  Users,
  Clock,
  Globe,
  Play,
  CheckCircle,
  Target,
  ChevronLeft,
  ChevronRight,
  FileText,
  Video,
  ClipboardList,
  HelpCircle,
} from 'lucide-react-native';
import { useColorScheme } from 'nativewind';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { THEME } from '@/lib/theme';
import { getFileFullUrl, cn } from '@/lib/utils';
import { useCourse } from '@/lib/hooks/courses.hook';
import RefreshableScrollView from '@/components/molecules/refreshable-scrollview';
import { CourseContentType } from '@/lib/constants/course-content-type.enum';
import ModuleAccordion from '@/components/organs/courses/enrollments/module-accordion';

// Content Type Icon Component
const ContentTypeIcon = ({
  type,
  size = 16,
  color,
}: {
  type: CourseContentType;
  size?: number;
  color: string;
}) => {
  switch (type) {
    case CourseContentType.VIDEO:
      return <Video size={size} color={color} />;
    case CourseContentType.ARTICLE:
      return <FileText size={size} color={color} />;
    case CourseContentType.ASSIGNMENT:
      return <ClipboardList size={size} color={color} />;
    case CourseContentType.QUIZ:
      return <HelpCircle size={size} color={color} />;
    default:
      return <FileText size={size} color={color} />;
  }
};

// Content Item Component
const ContentItem = ({ content, index }: { content: any; index: number }) => {
  const { colorScheme } = useColorScheme();
  const isDarkMode = colorScheme === 'dark';

  const formatDuration = (minutes: number) => {
    if (!minutes) return '';
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  return (
    <Pressable className="px-4 py-3">
      <View className="flex-row items-start gap-3">
        {/* Content Number */}
        <View className="mt-0.5 h-6 w-6 items-center justify-center rounded-full bg-muted">
          <Text className="text-xs font-semibold text-muted-foreground">{index + 1}</Text>
        </View>

        {/* Content Info */}
        <View className="flex-1">
          <View className="flex-row items-center gap-2">
            <ContentTypeIcon
              type={content.type}
              size={14}
              color={isDarkMode ? THEME.dark.primary : THEME.light.primary}
            />
            <Text className="text-sm font-medium text-foreground">{content.title}</Text>
          </View>

          {content.description && (
            <Text className="mt-1 text-xs text-muted-foreground" numberOfLines={2}>
              {content.description}
            </Text>
          )}

          <View className="mt-1.5 flex-row items-center gap-2">
            <Badge variant="secondary" className="px-1.5 py-0.5">
              <Text className="text-[10px]">
                {content.type.charAt(0).toUpperCase() + content.type.slice(1).toLowerCase()}
              </Text>
            </Badge>
            {content.duration && (
              <>
                <Text className="text-xs text-muted-foreground">•</Text>
                <Text className="text-xs text-muted-foreground">
                  {formatDuration(content.duration)}
                </Text>
              </>
            )}
          </View>
        </View>
      </View>
    </Pressable>
  );
};

// Main Component
const SingleCoursePage = () => {
  const { courseId } = useLocalSearchParams<{ courseId: string }>();
  const router = useRouter();
  const { colorScheme } = useColorScheme();
  const isDarkMode = colorScheme === 'dark';

  const { data: course, isLoading, error, refetch } = useCourse(courseId);

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator
          size="large"
          color={isDarkMode ? THEME.dark.primary : THEME.light.primary}
        />
        <Text className="mt-4 text-muted-foreground">Loading course...</Text>
      </View>
    );
  }

  if (error || !course) {
    return (
      <View className="flex-1 items-center justify-center bg-background px-6">
        <Text className="text-lg font-semibold text-foreground">Course not found</Text>
        <Button onPress={() => router.back()} className="mt-4">
          <Text>Go Back</Text>
        </Button>
      </View>
    );
  }

  const pricing = course.pricing?.MONTHLY || course.pricing?.YEARLY || course.pricing?.ONE_TIME;
  const priceLabel = course.isPaid
    ? pricing
      ? `${pricing.originalCurrency} ${pricing.originalPrice}`
      : 'N/A'
    : 'Free';

  // Calculate total course duration
  const totalCourseDuration =
    course.modules?.reduce((acc, module) => {
      const moduleDuration =
        module.contents?.reduce((mAcc: number, content: any) => {
          return mAcc + (content.duration || 0);
        }, 0) || 0;
      return acc + moduleDuration;
    }, 0) || 0;

  const formatCourseDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes} minutes`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours === 1) return mins > 0 ? `${hours} hour ${mins} minutes` : `${hours} hour`;
    return mins > 0 ? `${hours} hours ${mins} minutes` : `${hours} hours`;
  };

  return (
    <RefreshableScrollView onRefetch={refetch}>
      {/* Header Image */}
      <View className="relative h-96 w-full">
        <Image
          source={{
            uri: getFileFullUrl(course.thumbnailKey) || 'https://via.placeholder.com/400x300',
          }}
          contentFit="cover"
          cachePolicy="memory-disk"
          style={{ width: '100%', height: '100%' }}
          
        />

        {/* Back Button */}
        <Pressable
          onPress={() => router.back()}
          className="absolute left-4 top-12 rounded-full bg-black/50 p-2">
          <ChevronLeft size={24} color="white" />
        </Pressable>

        {/* Price Badge */}
        <Badge
          variant={course.isPaid ? 'default' : 'secondary'}
          className="absolute right-4 top-12">
          <Text className="text-sm font-bold">{priceLabel}</Text>
        </Badge>

        {/* Play Button Overlay */}
        {/* <View className="absolute inset-0 items-center justify-center">
          <View className="rounded-full bg-black/60 p-4">
            <Play size={32} color="white" fill="white" />
          </View>
        </View> */}
      </View>

      <View className="px-4 pb-32">
        {/* Course Title */}
        <View className="mt-6">
          <Text className="text-2xl font-bold text-foreground">{course.name}</Text>
          <Text className="mt-2 text-base text-muted-foreground">{course.shortDescription}</Text>
        </View>

        {/* Categories */}
        {course.categories && course.categories.length > 0 && (
          <View className="mt-4 flex-row flex-wrap gap-2">
            {course.categories.map((category, index) => (
              <Badge key={index} variant="outline">
                <Text className="text-xs">{category.name}</Text>
              </Badge>
            ))}
          </View>
        )}

        {/* Stats Row */}
        <View className="mt-6 flex-row flex-wrap gap-4">
          <View className="flex-row items-center">
            <Star size={16} color="#FCD34D" fill="#FCD34D" />
            <Text className="ml-1 text-sm font-semibold text-foreground">
              {course.stats?.averageRating?.toFixed(1) || '0.0'}
            </Text>
            <Text className="ml-1 text-sm text-muted-foreground">
              ({course.stats?.totalViews || 0} reviews)
            </Text>
          </View>

          <View className="flex-row items-center">
            <Users size={16} color={isDarkMode ? THEME.dark.primary : THEME.light.primary} />
            <Text className="ml-1 text-sm text-muted-foreground">
              {course.stats?.totalEnrollments?.toLocaleString() || 0} students
            </Text>
          </View>

          {totalCourseDuration > 0 && (
            <View className="flex-row items-center">
              <Clock size={16} color={isDarkMode ? THEME.dark.primary : THEME.light.primary} />
              <Text className="ml-1 text-sm text-muted-foreground">
                {formatCourseDuration(totalCourseDuration)}
              </Text>
            </View>
          )}

          <View className="flex-row items-center">
            <Globe size={16} color={isDarkMode ? THEME.dark.primary : THEME.light.primary} />
            <Text className="ml-1 text-sm text-muted-foreground">{course.language}</Text>
          </View>
        </View>

        {/* <View className="absolute bottom-0 left-0 right-0 border-t border-border bg-background p-4"> */}
        <Button size="lg" className="mt-5">
          <Text className="text-base font-semibold text-white">
            {course.isPaid ? `Enroll Now - ${priceLabel}` : 'Enroll for Free'}
          </Text>
        </Button>
        {/* </View> */}
        {/* About Course */}
        <Card className="mt-6">
          <CardHeader>
            <Text className="text-lg font-semibold">About this course</Text>
          </CardHeader>
          <CardContent>
            <Text className="text-sm leading-6 text-muted-foreground">{course.description}</Text>
          </CardContent>
        </Card>

        {/* What You'll Learn */}
        {course.learningObjectives && course.learningObjectives.length > 0 && (
          <Card className="mt-4">
            <CardHeader>
              <View className="flex-row items-center">
                <Target size={20} color={isDarkMode ? THEME.dark.primary : THEME.light.primary} />
                <Text className="ml-2 text-lg font-semibold">What you'll learn</Text>
              </View>
            </CardHeader>
            <CardContent>
              <View className="space-y-3">
                {course.learningObjectives.map((objective, index) => (
                  <View key={index} className="flex-row">
                    <CheckCircle size={16} color="#10B981" className="mt-1 flex-shrink-0" />
                    <Text className="ml-2 flex-1 text-sm text-muted-foreground">{objective}</Text>
                  </View>
                ))}
              </View>
            </CardContent>
          </Card>
        )}

        {/* Course Modules */}
        {course.modules && course.modules.length > 0 && (
          <View className="mt-6">
            <View className="mb-4 flex-row items-center justify-between">
              <View className="flex-row items-center">
                <BookOpen size={20} color={isDarkMode ? THEME.dark.primary : THEME.light.primary} />
                <Text className="ml-2 text-lg font-semibold">Course Content</Text>
              </View>
              <Badge variant="secondary">
                <Text className="text-xs">{course.modules.length} modules</Text>
              </Badge>
            </View>

            {course.modules.map((module, index) => (
              <ModuleAccordion key={module._id} module={module} withProgress={false} />
            ))}
          </View>
        )}

        {/* Instructor */}
        {course.instructor && (
          <Card className="mt-4">
            <CardHeader>
              <Text className="text-lg font-semibold">Instructor</Text>
            </CardHeader>
            <CardContent>
              <View className="flex-row items-start">
                <View className="h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                  <Text className="text-lg font-bold text-primary">
                    {course.instructor.firstName[0]}
                    {course.instructor.lastName[0]}
                  </Text>
                </View>
                <View className="ml-3 flex-1">
                  <Text className="text-base font-semibold text-foreground">
                    {course.instructor.firstName} {course.instructor.lastName}
                  </Text>
                  {course.instructor.profile?.bio && (
                    <Text className="mt-1 text-sm text-muted-foreground">
                      {course.instructor.profile?.bio}
                    </Text>
                  )}
                </View>
              </View>
            </CardContent>
          </Card>
        )}
      </View>
    </RefreshableScrollView>
  );
};

export default SingleCoursePage;
