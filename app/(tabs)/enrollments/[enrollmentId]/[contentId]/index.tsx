import { View, ScrollView, ActivityIndicator } from 'react-native';
import React, { useEffect, useState } from 'react';
import { Play, FileText, HelpCircle, PenTool, Clock, CheckCircle } from 'lucide-react-native';
import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/atoms/card';
import { Badge } from '@/components/atoms/badge';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useColorScheme } from 'nativewind';
import { cn } from '@/lib/utils';
import { CourseContentType } from '@/lib/constants/course-content-type.enum';
import { VideoContent } from '@/components/organs/courses/content/video-content';
import { AssignmentContent } from '@/components/organs/courses/content/assignment-content';
import { QuizContent } from '@/components/organs/courses/content/quiz-content';
import { ArticleContent } from '@/components/organs/courses/content/article-content';
import { contentKeys, useContent } from '@/lib/hooks/content.hook';
import { toggleContentComplete } from '@/lib/action/enrollment.action';
import { useQueryClient } from '@tanstack/react-query';
import { Toast } from 'toastify-react-native';
import { enrollmentKeys, useEnrollment } from '@/lib/hooks/enrollments.hook';
import { Icon } from '@/components/atoms/icon';
import { VideoType } from '@/lib/constants/video-type.enum';
import api from '@/lib/axios';
import { useAuthStore } from '@/lib/store/auth.store';
import { THEME } from '@/lib/theme';
import RefreshableScrollView from '@/components/molecules/refreshable-scrollview';

const ContentView = () => {
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();
  const params = useLocalSearchParams();
  const { colorScheme } = useColorScheme();
  const isDarkMode = colorScheme === 'dark';

  const contentId = params.contentId as string;
  const enrollmentId = params.enrollmentId as string;

  // Call all hooks at the top level, before any conditional returns
  const { data: content, isLoading, isError, error, refetch } = useContent(contentId);

  const { data } = useEnrollment(enrollmentId);
  const [isComplete, setIsComplete] = useState(
    data?.enrollment.progress.completedContents.includes(contentId) || false
  );

  // Update isComplete when content loads
  React.useEffect(() => {
    if (data) {
      setIsComplete(data?.enrollment.progress.completedContents.includes(contentId));
    }
  }, [data]);

  const getContentIcon = (type: CourseContentType) => {
    const iconProps = { size: 24 };
    switch (type) {
      case CourseContentType.VIDEO:
        return <Icon as={Play} {...iconProps} className="text-primary" />;
      case CourseContentType.ARTICLE:
        return <FileText {...iconProps} className="text-primary" />;
      case CourseContentType.QUIZ:
        return <Icon as={HelpCircle} {...iconProps} className="text-primary" />;
      case CourseContentType.ASSIGNMENT:
        return <PenTool {...iconProps} className="text-primary" />;
      default:
        return <FileText {...iconProps} className="text-primary" />;
    }
  };

  const getContentBadgeColor = (type: CourseContentType) => {
    switch (type) {
      case CourseContentType.VIDEO:
        return 'bg-blue-500';
      case CourseContentType.ARTICLE:
        return 'bg-green-500';
      case CourseContentType.QUIZ:
        return 'bg-purple-500';
      case CourseContentType.ASSIGNMENT:
        return 'bg-orange-500';
      default:
        return 'bg-primary';
    }
  };

  const queryClient = useQueryClient();

  const handleToggleComplete = async () => {
    try {
      setIsComplete(!isComplete);
      await toggleContentComplete(enrollmentId, contentId, !isComplete);
      queryClient.invalidateQueries({ queryKey: enrollmentKeys.single(enrollmentId) });
      Toast.success(!isComplete ? 'Content Completed' : 'Content Uncompleted');
    } catch (error: any) {
      Toast.error(error.message ? error.message : 'Something went wrong!');
    }
  };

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

  const renderContent = () => {
    if (!content) return null;

    switch (content.type) {
      case CourseContentType.VIDEO:
        return (
          <VideoContent
            content={content}
            isComplete={isComplete}
            onToggleComplete={handleToggleComplete}
          />
        );
      case CourseContentType.ARTICLE:
        return (
          <ArticleContent
            content={content}
            isComplete={isComplete}
            onToggleComplete={handleToggleComplete}
          />
        );
      case CourseContentType.QUIZ:
        return <QuizContent content={content} enrollmentId={enrollmentId} />;
      case CourseContentType.ASSIGNMENT:
        return <AssignmentContent content={content} />;
      default:
        return (
          <View className="items-center py-16">
            <FileText size={64} className="mb-4 text-muted-foreground" />
            <Text className="text-lg font-semibold">Content Type Not Supported</Text>
            <Text className="mt-2 text-sm text-muted-foreground">
              This content type is not yet implemented
            </Text>
          </View>
        );
    }
  };

  // Now handle conditional renders AFTER all hooks have been called
  // Loading state
  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator size="large" className="text-primary" />
        <Text className="mt-4 text-sm text-muted-foreground">Loading content...</Text>
      </View>
    );
  }

  // Error state
  if (isError || !content) {
    return (
      <View className="flex-1 items-center justify-center bg-background px-6">
        <View className="w-full max-w-md items-center rounded-2xl border border-destructive/20 bg-destructive/5 p-8">
          <Text className="mb-2 text-center text-xl font-bold text-destructive">
            Failed to Load Content
          </Text>
          <Text className="mb-6 text-center text-sm text-muted-foreground">
            {error instanceof Error
              ? error.message
              : 'Unable to load the content. Please try again.'}
          </Text>
          <Button onPress={() => router.back()} variant="outline" className="w-full">
            <Text>Go Back</Text>
          </Button>
        </View>
      </View>
    );
  }

  return (
   <RefreshableScrollView onRefetch={onRefresh}>

      {/* Header Card */}
      <View className="px-4 pb-4 pt-2">
        <Card className={cn(isDarkMode ? 'bg-zinc-900' : 'bg-white')}>
          <CardContent className="flex-row items-center justify-center gap-1">
            {/* Icon and Title */}
            <View className="w-9/12 flex-row items-start gap-4">
              <View
                className={cn(
                  'rounded-xl p-4',
                  content.type === CourseContentType.VIDEO && 'bg-blue-500/10',
                  content.type === CourseContentType.ARTICLE && 'bg-green-500/10',
                  content.type === CourseContentType.QUIZ && 'bg-purple-500/10',
                  content.type === CourseContentType.ASSIGNMENT && 'bg-orange-500/10'
                )}>
                {getContentIcon(content.type)}
              </View>
              <View className=" ">
                <Text className="mb-2 text-2xl font-bold leading-tight">{content.title}</Text>
                {content.description && (
                  <Text className="text-sm leading-relaxed text-muted-foreground">
                    {content.description}
                  </Text>
                )}
              </View>
            </View>

            {/* Meta Information */}
            <View className="w-4/12 flex-col gap-2">
              <Badge className={getContentBadgeColor(content.type)}>
                <Text className="text-sm font-semibold text-white">
                  {content.type.charAt(0) + content.type.slice(1).toLowerCase()}
                </Text>
              </Badge>

              {content.type === CourseContentType.QUIZ && content?.quizDurationInMinutes && (
                <View className="flex-row items-center justify-center gap-1.5 rounded-full bg-muted py-1.5">
                  <Clock size={14} className="text-muted-foreground" />
                  <Text className="text-sm font-medium text-muted-foreground">
                    {content.quizDurationInMinutes} min
                  </Text>
                </View>
              )}

              {isComplete && (
                <Badge className="bg-green-500">
                  <View className="flex-row items-center gap-1.5 py-0.5">
                    <CheckCircle size={14} className="text-white" />
                    <Text className="text-sm font-semibold text-white">Completed</Text>
                  </View>
                </Badge>
              )}
            </View>
          </CardContent>
        </Card>
      </View>

      {/* Content Body */}
      <View className="px-4 pb-32">{renderContent()}</View>
    </RefreshableScrollView>
  );
};

export default ContentView;
