import { View, ScrollView, Pressable, ActivityIndicator } from 'react-native';
import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Search,
  Filter,
  TrendingUp,
  Clock,
  CircleArrowRight,
  User,
} from 'lucide-react-native';
import { Text } from '@/components/ui/text';
import { Input } from '@/components/atoms/input';
import { Card, CardContent, CardHeader } from '@/components/atoms/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/atoms/avatar';
import { Badge } from '@/components/atoms/badge';
import { Progress } from '@/components/atoms/progress';
import { Button } from '@/components/ui/button';
import { Link, useRouter } from 'expo-router';
import { useColorScheme } from 'nativewind';
import { cn } from '@/lib/utils';
import { useEnrollments } from '@/lib/hooks/enrollments.hook';
import useGeneralStore from '@/lib/store/general.store';
import { IEnrollment } from '@/lib/types/IEnrollment.interface';
import { THEME } from '@/lib/theme';
import { Icon } from '@/components/atoms/icon';
import RefreshableScrollView from '@/components/molecules/refreshable-scrollview';

const MyCourses = () => {
  const router = useRouter();
  const { colorScheme } = useColorScheme();
  const isDarkMode = colorScheme === 'dark';

  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, isError, error, refetch } = useEnrollments();

  const enrollments: IEnrollment[] = data?.pages.flatMap((page: any) => page?.docs || []) || [];

  // Calculate stats
  const totalProgress =
    enrollments.reduce((sum, e) => sum + e?.progressPercentage || 0, 0) / enrollments.length;

  const completedCourses = enrollments.filter((e) => e.progressPercentage === 100).length;

  const totalTimeSpent = enrollments.reduce((sum, e) => sum + e.timeSpentMinutes, 0);

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    return `${hours}h`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-green-500';
      case 'EXPIRED':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  // Pull-to-refresh handler
  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await refetch();
    } catch (error) {
      console.error('Error refreshing enrollments:', error);
    } finally {
      setRefreshing(false);
    }
  };

  // Filter enrollments based on search term
  const filteredEnrollments = enrollments.filter((enrollment) =>
    enrollment?.course?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" />
        <Text className="mt-4 text-muted-foreground">Loading courses details...</Text>
      </View>
    );
  }

  return (
   <RefreshableScrollView onRefetch={onRefresh}>
      {/* Header */}
      <View className="px-6 pb-4 pt-12">
        <Text className="mb-2 text-2xl font-bold">My Learning Dashboard</Text>
        <Text className="text-sm text-muted-foreground">
          Track your progress and continue your learning journey
        </Text>
      </View>

      {/* Stats Cards */}
      {!isLoading && enrollments.length <= 0 ? (
        <View className="flex flex-1 items-center justify-center">
          <View className="w-7/12 items-center gap-2">
            <Icon as={Search} size={64} />
            <Text className="text-center text-2xl">No Enrollments yet</Text>
            <Link asChild href={'/(tabs)/browse'} className="w-full">
              <Button className="h-11 w-10/12">
                <Text className="text-lg font-extrabold">Browse Courses</Text>
                <Icon
                  as={CircleArrowRight}
                  color={THEME[colorScheme || 'light'].background}
                  size={25}
                />
              </Button>
            </Link>
          </View>
        </View>
      ) : (
        <>
          <View className="px-6 pb-6">
            <View className="flex-row flex-wrap gap-3">
              {/* Enrolled Courses */}
              <Card className={cn('min-w-[45%] flex-1')}>
                <CardContent className="p-4">
                  <View className="flex-row items-center gap-3">
                    <View className="rounded-lg bg-blue-500/10 p-2">
                      <BookOpen size={20} className="text-blue-600" />
                    </View>
                    <View>
                      <Text className="text-xs text-muted-foreground">Enrolled</Text>
                      <Text className="text-2xl font-bold">{enrollments.length}</Text>
                    </View>
                  </View>
                </CardContent>
              </Card>

              {/* Average Progress */}
              <Card className={cn('min-w-[45%] flex-1')}>
                <CardContent className="p-4">
                  <View className="flex-row items-center gap-3">
                    <View className="rounded-lg bg-green-500/10 p-2">
                      <TrendingUp size={20} className="text-green-600" />
                    </View>
                    <View>
                      <Text className="text-xs text-muted-foreground">Progress</Text>
                      <Text className="text-2xl font-bold">
                        {isNaN(totalProgress) ? 0 : Math.round(totalProgress)}%
                      </Text>
                    </View>
                  </View>
                </CardContent>
              </Card>

              {/* Completed */}
              <Card className={cn('min-w-[45%] flex-1')}>
                <CardContent className="p-4">
                  <View className="flex-row items-center gap-3">
                    <View className="rounded-lg bg-purple-500/10 p-2">
                      <BookOpen size={20} className="text-purple-600" />
                    </View>
                    <View>
                      <Text className="text-xs text-muted-foreground">Completed</Text>
                      <Text className="text-2xl font-bold">{completedCourses}</Text>
                    </View>
                  </View>
                </CardContent>
              </Card>

              {/* Time Spent */}
              <Card className={cn('min-w-[45%] flex-1')}>
                <CardContent className="p-4">
                  <View className="flex-row items-center gap-3">
                    <View className="rounded-lg bg-orange-500/10 p-2">
                      <Clock size={20} className="text-orange-600" />
                    </View>
                    <View>
                      <Text className="text-xs text-muted-foreground">Time</Text>
                      <Text className="text-2xl font-bold">{Math.floor(totalTimeSpent / 60)}h</Text>
                    </View>
                  </View>
                </CardContent>
              </Card>
            </View>
          </View>

          {/* Search Bar */}
          <View className="border-0 bg-transparent px-3 pb-6">
            <Card className="border-0 bg-transparent">
              <CardContent className="border-0 bg-transparent p-4">
                <View className="relative border-0 bg-transparent">
                  <View className="absolute left-3 top-3 z-10">
                    <Search size={20} className="text-muted-foreground" />
                  </View>
                  <Input
                    placeholder="Search your courses..."
                    value={searchTerm}
                    onChangeText={setSearchTerm}
                    className="pl-10"
                  />
                </View>
              </CardContent>
            </Card>
          </View>

          {/* Course List */}
          <View className="px-6 pb-48">
            {filteredEnrollments.length === 0 && searchTerm ? (
              <View className="items-center py-12">
                <Search size={48} className="text-muted-foreground" />
                <Text className="mt-4 text-lg font-semibold">No courses found</Text>
                <Text className="text-sm text-muted-foreground">
                  Try searching with different keywords
                </Text>
              </View>
            ) : (
              <View className="gap-4">
                {filteredEnrollments.map((enrollment) => (
                  <Pressable
                    key={enrollment._id}
                    onPress={() => router.push(`/enrollments/${enrollment._id}`)}>
                    <Card className={cn('overflow-hidden')}>
                      <CardHeader className="pb-3">
                        <View className="flex-row items-start justify-between">
                          <Text className="flex-1 pr-2 text-lg font-semibold" numberOfLines={2}>
                            {enrollment?.course?.name || 'Course Name'}
                          </Text>
                          <View className="flex-row gap-2">
                            {enrollment.subscription && (
                              <Badge className={getStatusColor(enrollment.subscription.status)}>
                                <Text className="text-xs font-semibold text-white">
                                  {enrollment.subscription.status}
                                </Text>
                              </Badge>
                            )}
                            {enrollment.certificate.issued && (
                              <Badge className="bg-yellow-500">
                                <Text className="text-xs font-semibold text-white">✓</Text>
                              </Badge>
                            )}
                          </View>
                        </View>
                        <Text className="mt-1 text-sm text-muted-foreground" numberOfLines={2}>
                          {enrollment?.course?.shortDescription ||
                            enrollment?.course?.description ||
                            'Course Description'}
                        </Text>
                      </CardHeader>

                      <CardContent className="pt-0">
                        <View className="gap-4">
                          {/* Progress */}
                          <View className="gap-2">
                            <View className="flex-row justify-between">
                              <Text className="text-sm">Progress</Text>
                              <Text className="text-sm font-semibold">
                                {enrollment.progressPercentage}%
                              </Text>
                            </View>
                            <Progress value={enrollment.progressPercentage} className="h-2" />
                          </View>

                          {/* Stats */}
                          <View className="flex-row justify-between">
                            <View className="flex-row items-center gap-2">
                              <Icon as={User} />
                              <Text className="text-sm" numberOfLines={1}>
                                {enrollment.course?.instructor?.firstName}{' '}
                                {enrollment.course?.instructor?.lastName}
                              </Text>
                            </View>
                            <View className="flex-row items-center gap-2">
                              <Icon as={BookOpen} />
                              <Text className="text-sm">
                                {enrollment.course?.modulesIds?.length} Modules
                              </Text>
                            </View>
                          </View>

                          {/* Rating & Enrollment */}
                          {enrollment?.course?.stats && (
                            <View className="flex-row items-center gap-4">
                              <Text className="text-sm text-muted-foreground">
                                ⭐ {enrollment.course.stats.averageRating.toFixed(1)}
                              </Text>
                              <Text className="text-sm text-muted-foreground">
                                {enrollment.course.stats.totalEnrollments.toLocaleString()} students
                              </Text>
                            </View>
                          )}

                          {/* Footer */}
                          <View className="flex-row items-center justify-between pt-2">
                            <Text className="text-xs text-muted-foreground">
                              Enrolled {new Date(enrollment.enrolledAt).toLocaleDateString()}
                            </Text>
                            <Button
                              onPress={() => router.push(`/enrollments/${enrollment._id}`)}
                              size="sm"
                              className="rounded-full">
                              <Text className="font-semibold text-primary-foreground">
                                Continue
                              </Text>
                            </Button>
                          </View>
                        </View>
                      </CardContent>
                    </Card>
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        </>
      )}
    </RefreshableScrollView>
  );
};

export default MyCourses;
