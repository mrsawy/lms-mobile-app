import { View, Pressable } from 'react-native';
import { Play, FileText, HelpCircle, PenTool, CheckCircle, Clock, Lock } from 'lucide-react-native';
import { Text } from '@/components/ui/text';
import { Badge } from '@/components/atoms/badge';
import { cn } from '@/lib/utils';
import { CourseContentType } from '@/lib/constants/course-content-type.enum';

interface ContentItemProps {
  content: any;
  isCompleted: boolean;
  onPress: () => void;
  isLocked?: boolean;
}

const ContentItem = ({ content, isCompleted, onPress, isLocked = false }: ContentItemProps) => {
  const getContentIcon = (type: string) => {
    const iconProps = { size: 20, strokeWidth: 2 };

    switch (type) {
      case CourseContentType.VIDEO:
        return <Play {...iconProps} className="text-blue-500" />;
      case CourseContentType.ARTICLE:
        return <FileText {...iconProps} className="text-green-500" />;
      case CourseContentType.QUIZ:
        return <HelpCircle {...iconProps} className="text-purple-500" />;
      case CourseContentType.ASSIGNMENT:
        return <PenTool {...iconProps} className="text-orange-500" />;
      default:
        return <FileText {...iconProps} className="text-muted-foreground" />;
    }
  };

  const getContentTypeName = (type: string) => {
    switch (type) {
      case CourseContentType.VIDEO:
        return 'Video';
      case CourseContentType.ARTICLE:
        return 'Article';
      case CourseContentType.QUIZ:
        return 'Quiz';
      case CourseContentType.ASSIGNMENT:
        return 'Assignment';
      default:
        return 'Content';
    }
  };

  const getContentTypeColor = (type: string) => {
    switch (type) {
      case CourseContentType.VIDEO:
        return 'bg-blue-500/10 text-blue-700 dark:text-blue-400';
      case CourseContentType.ARTICLE:
        return 'bg-green-500/10 text-green-700 dark:text-green-400';
      case CourseContentType.QUIZ:
        return 'bg-purple-500/10 text-purple-700 dark:text-purple-400';
      case CourseContentType.ASSIGNMENT:
        return 'bg-orange-500/10 text-orange-700 dark:text-orange-400';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <Pressable
      onPress={isLocked ? undefined : onPress}
      disabled={isLocked}
      className={cn('active:bg-muted/50', isLocked && 'opacity-60')}>
      <View className="flex-row items-center gap-3 p-4">
        {/* Icon */}
        <View
          className={cn(
            'h-10 w-10 items-center justify-center rounded-lg',
            content.type === CourseContentType.VIDEO && 'bg-blue-500/10',
            content.type === CourseContentType.ARTICLE && 'bg-green-500/10',
            content.type === CourseContentType.QUIZ && 'bg-purple-500/10',
            content.type === CourseContentType.ASSIGNMENT && 'bg-orange-500/10'
          )}>
          {isLocked ? (
            <Lock size={20} className="text-muted-foreground" strokeWidth={2} />
          ) : (
            getContentIcon(content.type)
          )}
        </View>

        {/* Content Info */}
        <View className="flex-1">
          <Text className="mb-1 font-semibold leading-snug" numberOfLines={2}>
            {content.title}
          </Text>

          {/* Type and Duration */}
          <View className="flex-row flex-wrap items-center gap-2">
            <Badge className={cn('px-2 py-0.5', getContentTypeColor(content.type))}>
              <Text className="text-xs font-medium">{getContentTypeName(content.type)}</Text>
            </Badge>

            {content.duration && (
              <>
                <Text className="text-xs text-muted-foreground">•</Text>
                <View className="flex-row items-center gap-1">
                  <Clock size={12} className="text-muted-foreground" />
                  <Text className="text-xs text-muted-foreground">{content.duration} min</Text>
                </View>
              </>
            )}

            {content.quizDurationInMinutes && (
              <>
                <View className="flex-row items-center gap-1">
                  <Clock size={12} className="text-muted-foreground" />
                  <Text className="text-xs text-muted-foreground">
                    {content.quizDurationInMinutes} min
                  </Text>
                </View>
              </>
            )}

            {isLocked && (
              <>
                <Text className="text-xs text-muted-foreground">•</Text>
                <Text className="text-xs font-medium text-muted-foreground">Locked</Text>
              </>
            )}
          </View>
        </View>

        {/* Completion Status */}
        {isCompleted && !isLocked && (
          <View className="rounded-full bg-green-500/10 p-1.5">
            <CheckCircle size={20} className="text-green-500" strokeWidth={2.5} />
          </View>
        )}
      </View>
    </Pressable>
  );
};

export default ContentItem;
