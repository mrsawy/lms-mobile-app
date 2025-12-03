import { View, ScrollView, Pressable, ActivityIndicator } from 'react-native';
import React, { useState } from 'react';
import { Award, BookOpen, Clock, Star, Users, Calendar, TrendingUp } from 'lucide-react-native';
import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/atoms/card';
import { Badge } from '@/components/atoms/badge';
import { Progress } from '@/components/atoms/progress';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useColorScheme } from 'nativewind';
import { cn } from '@/lib/utils';
import ModuleAccordion from '@/components/organs/courses/enrollments/module-accordion';
import { useEnrollment } from '@/lib/hooks/enrollments.hook';
import { THEME } from '@/lib/theme';
import RefreshableScrollView from '@/components/molecules/refreshable-scrollview';

const CourseDetail = () => {
  const [refreshing, setRefreshing] = useState(false);

  const router = useRouter();
  const params = useLocalSearchParams();
  const { colorScheme } = useColorScheme();
  const isDarkMode = colorScheme === 'dark';

  const enrollmentId = params.enrollmentId as string;
  const { data, isLoading, isError, error, refetch } = useEnrollment(enrollmentId);

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours === 0) return `${mins}m`;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  const handleContentPress = (contentId: string) => {
    router.push(`/enrollments/${enrollmentId}/${contentId}`);
  };

  // Loading state
  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator size="large" className="text-primary" />
        <Text className="mt-4 text-sm text-muted-foreground">Loading course details...</Text>
      </View>
    );
  }

  // Error state
  if (isError) {
    return (
      <RefreshableScrollView
        onRefetch={refetch}
        className="flex-1 items-center justify-center bg-background px-6">
        <View className="w-full max-w-md items-center rounded-2xl border border-destructive/20 bg-destructive/5 p-8">
          <Text className="mb-2 text-center text-xl font-bold text-destructive">
            Oops! Something went wrong
          </Text>
          <Text className="mb-6 text-center text-sm text-muted-foreground">
            {error instanceof Error ? error.message : 'Failed to load course details'}
          </Text>
          <Button onPress={() => router.back()} variant="outline" className="w-full">
            <Text>Go Back</Text>
          </Button>
        </View>
      </RefreshableScrollView>
    );
  }

  // Empty state
  if (!data || !data.course) {
    return (
      <RefreshableScrollView
        onRefetch={refetch}
        className="flex-1 items-center justify-center bg-background px-6">
        <View className="w-full max-w-md items-center">
          <BookOpen size={64} className="mb-4 text-muted-foreground" />
          <Text className="mb-2 text-center text-xl font-bold">Course not found</Text>
          <Text className="mb-6 text-center text-sm text-muted-foreground">
            This course may have been removed or you don't have access to it.
          </Text>
          <Button onPress={() => router.back()} className="w-full">
            <Text>Return to My Courses</Text>
          </Button>
        </View>
      </RefreshableScrollView>
    );
  }

  const { course, enrollment } = data;
  const progressPercentage = enrollment?.progressPercentage || 0;

  return (
    <RefreshableScrollView
      onRefetch={refetch}>
      {/* Hero Section */}
      <View className="px-4 pt-2">
        <Card className={cn('overflow-hidden')}>
          <CardContent className="p-6">
            <View className="mb-4">
              <Text className="mb-2 text-3xl font-bold leading-tight">{course.name}</Text>
              <Text className="text-base leading-relaxed text-muted-foreground">
                {course.description || course.shortDescription}
              </Text>
            </View>

            {/* Stats Grid */}
            <View className="mb-6 flex-row flex-wrap gap-3">
              {course.duration && (
                <View className="flex-row items-center gap-2 rounded-lg bg-primary/10 px-3 py-2">
                  <Clock size={16} className="text-primary" />
                  <Text className="text-sm font-medium">{course.duration}</Text>
                </View>
              )}
              {course.stats?.totalEnrollments && (
                <View className="flex-row items-center gap-2 rounded-lg bg-blue-500/10 px-3 py-2">
                  <Users size={16} className="text-blue-500" />
                  <Text className="text-sm font-medium">
                    {course.stats.totalEnrollments.toLocaleString()}
                  </Text>
                </View>
              )}
              {course.stats?.averageRating && (
                <View className="flex-row items-center gap-2 rounded-lg bg-yellow-500/10 px-3 py-2">
                  <Star size={16} className="text-yellow-500" />
                  <Text className="text-sm font-medium">
                    {course.stats.averageRating.toFixed(1)}
                  </Text>
                </View>
              )}
              {course.language && (
                <View className="flex-row items-center gap-2 rounded-lg bg-purple-500/10 px-3 py-2">
                  <BookOpen size={16} className="text-purple-500" />
                  <Text className="text-sm font-medium">{course.language}</Text>
                </View>
              )}
            </View>

            {/* Learning Objectives */}
            {course.learningObjectives && course.learningObjectives.length > 0 && (
              <View className="rounded-xl bg-primary/5 p-4">
                <Text className="mb-3 text-base font-semibold">What you'll learn</Text>
                <View className="gap-2">
                  {course.learningObjectives.map((objective: string, index: number) => (
                    <View key={index} className="flex-row items-start gap-2">
                      <View className="mt-1 h-5 w-5 items-center justify-center rounded-full bg-primary">
                        <Text className="text-xs font-bold text-primary-foreground">✓</Text>
                      </View>
                      <Text className="flex-1 text-sm leading-relaxed">{objective}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </CardContent>
        </Card>
      </View>

      {/* Progress Card */}
      {enrollment && (
        <View className="px-4 pt-4">
          <Card>
            <CardHeader className="pb-3">
              <View className="flex-row items-center justify-between">
                <Text className="text-lg font-bold">Your Progress</Text>
                <Badge className={cn(progressPercentage === 100 ? 'bg-green-500' : 'bg-primary')}>
                  <Text className="font-semibold text-white">{progressPercentage}%</Text>
                </Badge>
              </View>
            </CardHeader>
            <CardContent className="pt-0">
              <View className="gap-4">
                {/* Progress Bar */}
                <View>
                  <Progress value={progressPercentage} className="h-3" />
                  <Text className="mt-2 text-xs text-muted-foreground">
                    {progressPercentage === 100
                      ? 'Course completed! 🎉'
                      : `${100 - progressPercentage}% remaining`}
                  </Text>
                </View>

                {/* Stats Row */}
                <View className="flex-row gap-3">
                  {enrollment.timeSpentMinutes !== undefined && (
                    <View className="flex-1 rounded-lg bg-muted/50 p-3">
                      <View className="mb-1 flex-row items-center gap-1">
                        <Clock size={14} className="text-muted-foreground" />
                        <Text className="text-xs text-muted-foreground">Time Spent</Text>
                      </View>
                      <Text className="text-lg font-bold">
                        {formatDuration(enrollment.timeSpentMinutes)}
                      </Text>
                    </View>
                  )}
                  {enrollment.lastAccessedAt && (
                    <View className="flex-1 rounded-lg bg-muted/50 p-3">
                      <View className="mb-1 flex-row items-center gap-1">
                        <Calendar size={14} className="text-muted-foreground" />
                        <Text className="text-xs text-muted-foreground">Last Accessed</Text>
                      </View>
                      <Text className="text-lg font-bold">
                        {new Date(enrollment.lastAccessedAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </Text>
                    </View>
                  )}
                </View>

                {/* Certificate Badge */}
                {enrollment.certificate?.issued && (
                  <View className="flex-row items-center gap-3 rounded-lg border border-green-500/20 bg-green-500/10 p-4">
                    <View className="rounded-full bg-green-500 p-2">
                      <Award size={20} className="text-white" />
                    </View>
                    <View className="flex-1">
                      <Text className="font-semibold text-green-700 dark:text-green-400">
                        Certificate Earned
                      </Text>
                      <Text className="text-xs text-muted-foreground">
                        Issued on {new Date(enrollment.certificate.issuedAt!).toLocaleDateString()}
                      </Text>
                    </View>
                    <Button size="sm" variant="outline" className="border-green-500">
                      <Text className="text-xs text-green-700 dark:text-green-400">View</Text>
                    </Button>
                  </View>
                )}
              </View>
            </CardContent>
          </Card>
        </View>
      )}

      {/* Course Content */}
      {course.modules && course.modules.length > 0 && (
        <View className="px-4 pb-32 pt-6">
          <View className="mb-4 flex-row items-center justify-between">
            <Text className="text-xl font-bold">Course Content</Text>
            <View className="rounded-full bg-muted px-3 py-1">
              <Text className="text-xs font-medium text-muted-foreground">
                {course.modules.length} {course.modules.length === 1 ? 'Module' : 'Modules'}
              </Text>
            </View>
          </View>

          <View className="w-full gap-3">
            {course.modules.map((module: any, index: number) => (
              <ModuleAccordion
                key={module._id}
                module={{ ...module, order: index + 1 }}
                isCompleted={enrollment?.progress?.completedModules?.includes(module._id) || false}
                completedContents={enrollment?.progress?.completedContents || []}
                onContentPress={handleContentPress}
              />
            ))}
          </View>
        </View>
      )}
    </RefreshableScrollView>
  );
};

export default CourseDetail;
