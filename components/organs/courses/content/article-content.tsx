import { View, ScrollView, Pressable } from 'react-native';
import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  Bookmark,
  Share2,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
  Lightbulb,
} from 'lucide-react-native';
import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/atoms/card';
import { Badge } from '@/components/atoms/badge';
import { Progress } from '@/components/atoms/progress';
import { cn } from '@/lib/utils';

import { useColorScheme } from 'nativewind';
import { IContent } from '@/lib/types/course/Icontent.interface';
import { Icon } from '@/components/atoms/icon';

interface ArticleContentProps {
  content: IContent;
  isComplete: boolean;
  onToggleComplete: (id: string) => void;
}

export const ArticleContent = ({ content, isComplete, onToggleComplete }: ArticleContentProps) => {
  const { colorScheme } = useColorScheme();
  const isDarkMode = colorScheme === 'dark';

  const [fontSize, setFontSize] = useState(16);

  const handleFontIncrease = () => {
    if (fontSize < 24) setFontSize(fontSize + 2);
  };

  const handleFontDecrease = () => {
    if (fontSize > 12) setFontSize(fontSize - 2);
  };

  return (
    <View className="flex-1 gap-4">
      {/* Reading Controls */}
      <Card>
        <CardContent className="p-3">
          <View className="flex-row items-center justify-between">
            {/* Font Size Controls */}
            <View className="flex-row items-center gap-2">
              <Text className="mr-2 text-base font-extrabold text-muted-foreground">
                Font Size :
              </Text>
              <Pressable
                onPress={handleFontDecrease}
                className="rounded-lg bg-muted p-2 active:bg-muted/80"
                disabled={fontSize <= 12}>
                <ZoomOut
                  size={18}
                  className={cn(fontSize <= 12 ? 'text-muted-foreground' : 'text-foreground')}
                />
              </Pressable>
              <Text className="w-8 text-center text-sm font-medium">{fontSize}</Text>
              <Pressable
                onPress={handleFontIncrease}
                className="rounded-lg bg-muted p-2 active:bg-muted/80"
                disabled={fontSize >= 24}>
                <ZoomIn
                  size={18}
                  className={cn(fontSize >= 24 ? 'text-muted-foreground' : 'text-foreground')}
                />
              </Pressable>
            </View>
          </View>
        </CardContent>
      </Card>

      {/* Article Content */}
      <Card>
        <CardContent className="p-0">
          <ScrollView
            scrollEventThrottle={16}
            showsVerticalScrollIndicator={false}
            className="max-h-[600px]">
            <View className="p-6">
              {content.body ? (
                <View className="gap-4">
                  {/* Split content into paragraphs */}
                  {content.body.split(/\n\n+/).map((paragraph, index) => {
                    // Check if it's a heading (starts with #)
                    if (paragraph.trim().startsWith('#')) {
                      const headingLevel = paragraph.match(/^#+/)?.[0].length || 1;
                      const headingText = paragraph.replace(/^#+\s*/, '');

                      return (
                        <Text
                          key={index}
                          className={cn(
                            'font-bold leading-tight',
                            headingLevel === 1 && 'text-3xl',
                            headingLevel === 2 && 'text-2xl',
                            headingLevel === 3 && 'text-xl',
                            headingLevel >= 4 && 'text-lg'
                          )}
                          style={{
                            fontSize:
                              headingLevel === 1
                                ? fontSize + 12
                                : headingLevel === 2
                                  ? fontSize + 8
                                  : fontSize + 4,
                          }}>
                          {headingText}
                        </Text>
                      );
                    }

                    // Check if it's a bullet list
                    if (paragraph.trim().startsWith('•') || paragraph.trim().startsWith('-')) {
                      const items = paragraph.split('\n').filter(Boolean);
                      return (
                        <View key={index} className="gap-2">
                          {items.map((item, itemIndex) => (
                            <View key={itemIndex} className="flex-row gap-2">
                              <Text className="mt-1 text-primary" style={{ fontSize }}>
                                •
                              </Text>
                              <Text
                                className="flex-1 leading-relaxed text-foreground"
                                style={{ fontSize }}>
                                {item.replace(/^[•-]\s*/, '')}
                              </Text>
                            </View>
                          ))}
                        </View>
                      );
                    }

                    // Regular paragraph
                    return (
                      <Text
                        key={index}
                        className="leading-relaxed text-foreground"
                        style={{ fontSize, lineHeight: fontSize * 1.6 }}>
                        {paragraph.trim()}
                      </Text>
                    );
                  })}
                </View>
              ) : (
                <View className="items-center py-16">
                  <BookOpen size={64} className="mb-4 text-muted-foreground" />
                  <Text className="text-lg font-semibold">No content available</Text>
                  <Text className="mt-2 text-sm text-muted-foreground">
                    This article content is not yet available
                  </Text>
                </View>
              )}
            </View>
          </ScrollView>
        </CardContent>
      </Card>

      {/* Learning Objectives (if available) */}
      {content.description && (
        <Card
          className={cn('border-l-4 border-l-blue-500', isDarkMode ? 'bg-zinc-900' : 'bg-white')}>
          <CardHeader className="pb-3">
            <View className="flex-row items-center gap-2">
              <View className="rounded-full bg-blue-500/10 p-2">
                <BookOpen size={18} className="text-blue-500" />
              </View>
              <Text className="text-base font-bold">About This Article</Text>
            </View>
          </CardHeader>
          <CardContent className="pt-0">
            <Text className="leading-relaxed text-muted-foreground">{content.description}</Text>
          </CardContent>
        </Card>
      )}

      {/* Complete Button */}
      <Button
        onPress={() => onToggleComplete(content._id)}
        className={cn('w-full', isComplete && 'bg-green-500 hover:bg-green-600')}>
        <View className="flex-row items-center gap-2">
          <CheckCircle2 size={20} className="text-primary-foreground" />
          <Text className="font-semibold text-primary-foreground">
            {isComplete ? 'Mark as Incomplete' : 'Mark as Complete'}
          </Text>
        </View>
      </Button>

      {/* Reading Tip */}
      {!isComplete && (
        <Card
          className={cn(
            'border-l-4 border-l-amber-500 bg-amber-500/5',
            isDarkMode && 'bg-amber-500/10'
          )}>
          <CardContent className="p-4">
            <View className="flex-row items-start gap-3">
              <Lightbulb size={20} className="mt-0.5 text-amber-500" />
              <View className="flex-1">
                <Text className="mb-1 font-semibold text-amber-700 dark:text-amber-400">
                  Reading Tip
                </Text>
                <Text className="text-sm leading-relaxed text-amber-600 dark:text-amber-300">
                  Take your time to understand each concept before moving forward.
                </Text>
              </View>
            </View>
          </CardContent>
        </Card>
      )}
    </View>
  );
};
