import { View, Pressable } from 'react-native';
import { useState } from 'react';
import { CheckCircle, ChevronRight, BookOpen, Clock } from 'lucide-react-native';
import { useColorScheme } from 'nativewind';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { Card, CardContent } from '@/components/atoms/card';
import { Text } from '@/components/ui/text';
import { Badge } from '@/components/atoms/badge';
import { Progress } from '@/components/atoms/progress';
import { cn } from '@/lib/utils';
import ContentItem from './content-item';

interface ModuleAccordionProps {
  module: any;
  isCompleted?: boolean;
  completedContents?: string[];
  onContentPress?: (contentId: string) => void;
  withProgress?: boolean;
}

const ModuleAccordion = ({
  module,
  isCompleted = false,
  completedContents = [],
  onContentPress = () => {},
  withProgress = true,
}: ModuleAccordionProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const { colorScheme } = useColorScheme();
  const isDarkMode = colorScheme === 'dark';

  const rotation = useSharedValue(0);
  const contentHeight = useSharedValue(0);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const contentStyle = useAnimatedStyle(() => ({
    maxHeight: contentHeight.value,
    opacity: withTiming(isExpanded ? 1 : 0, {
      duration: 300,
      easing: Easing.bezier(0.4, 0.0, 0.2, 1),
    }),
  }));

  const toggleExpand = () => {
    const newExpanded = !isExpanded;
    setIsExpanded(newExpanded);

    rotation.value = withTiming(newExpanded ? 90 : 0, {
      duration: 300,
      easing: Easing.bezier(0.4, 0.0, 0.2, 1),
    });

    // Estimate height based on content count (adjust multiplier as needed)
    const estimatedHeight = newExpanded ? module.contents.length * 100 + 20 : 0;
    contentHeight.value = withTiming(estimatedHeight, {
      duration: 300,
      easing: Easing.bezier(0.4, 0.0, 0.2, 1),
    });
  };

  const completedCount =
    module.contents?.filter((c: any) => completedContents.includes(c._id)).length || 0;

  const totalContents = module.contents?.length || 0;
  const progressPercentage = totalContents > 0 ? (completedCount / totalContents) * 100 : 0;

  // Calculate total duration
  const totalDuration =
    module.contents?.reduce((acc: number, content: any) => {
      return acc + (content.duration || 0);
    }, 0) || 0;

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  return (
    <Card className={cn('mb-3 overflow-hidden pb-0')}>
      {/* Header */}
      <Pressable onPress={toggleExpand}>
        <CardContent className="p-4">
          <View className="flex-row items-start justify-between">
            <View className="flex-1 flex-row items-start gap-3">
              {/* Chevron Icon */}
              <Animated.View style={[iconStyle, { paddingTop: 2 }]}>
                <ChevronRight size={20} className="text-primary" strokeWidth={2.5} />
              </Animated.View>

              {/* Module Info */}
              <View className="flex-1">
                {/* Module Number Badge */}
                {module.order && (
                  <Badge variant="outline" className="mb-2 self-start">
                    <Text className="text-xs font-semibold">Module {module.order}</Text>
                  </Badge>
                )}

                {/* Title */}
                <Text className="mb-1 text-base font-bold leading-snug">{module.title}</Text>

                {/* Description */}
                {module.description && (
                  <Text className="mb-2 text-sm leading-relaxed text-muted-foreground">
                    {module.description}
                  </Text>
                )}

                {/* Stats Row */}
                <View className="mt-2 flex-row flex-wrap items-center gap-3">
                  <View className="flex-row items-center gap-1">
                    <BookOpen size={14} className="text-muted-foreground" />
                    <Text className="text-xs text-muted-foreground">
                      {totalContents} {totalContents === 1 ? 'item' : 'items'}
                    </Text>
                  </View>

                  {totalDuration > 0 && (
                    <>
                      <Text className="text-xs text-muted-foreground">•</Text>
                      <View className="flex-row items-center gap-1">
                        <Clock size={14} className="text-muted-foreground" />
                        <Text className="text-xs text-muted-foreground">
                          {formatDuration(totalDuration)}
                        </Text>
                      </View>
                    </>
                  )}
                  {withProgress && (
                    <>
                      <Text className="text-xs text-muted-foreground">•</Text>
                      <Text className="text-xs font-medium text-muted-foreground">
                        {completedCount}/{totalContents} completed
                      </Text>
                    </>
                  )}
                </View>

                {/* Progress Bar */}
                {withProgress && (
                  <View className="mt-3">
                    <Progress
                      value={progressPercentage}
                      className={cn('h-2', progressPercentage === 100 && '[&>div]:bg-green-500')}
                    />
                  </View>
                )}
              </View>
            </View>

            {/* Completion Badge */}
            {isCompleted && (
              <View className="ml-2">
                <CheckCircle size={24} className="text-green-500" strokeWidth={2.5} />
              </View>
            )}
          </View>
        </CardContent>
      </Pressable>

      {/* Expandable Content */}
      <Animated.View style={[contentStyle, { overflow: 'hidden' }]}>
        <View className="border-t border-border bg-muted/30">
          {module.contents?.map((content: any, index: number) => (
            <View key={content._id}>
              <ContentItem
                content={content}
                isCompleted={completedContents.includes(content._id)}
                onPress={() => onContentPress(content._id)}
              />
              {index < module.contents.length - 1 && (
                <View className="mx-4 border-b border-border/50" />
              )}
            </View>
          ))}
        </View>
      </Animated.View>
    </Card>
  );
};

export default ModuleAccordion;
