import { View, TextInput, Pressable } from 'react-native';
import React, { useState } from 'react';
import { Upload, FileText, Calendar, Award, Send, Paperclip, X } from 'lucide-react-native';
import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/atoms/card';
import { Badge } from '@/components/atoms/badge';
import { cn } from '@/lib/utils';
import { IContent } from '@/lib/types/course/Icontent.interface';


interface AssignmentContentProps {
  content: IContent;
}

export const AssignmentContent = ({ content }: AssignmentContentProps) => {
  const [submissionText, setSubmissionText] = useState('');
  const [attachedFiles, setAttachedFiles] = useState<string[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = () => {
    // Handle assignment submission
    setIsSubmitted(true);
  };

  const removeFile = (index: number) => {
    setAttachedFiles(attachedFiles.filter((_, i) => i !== index));
  };

  const isDueSoon = content.dueDate 
    ? new Date(content.dueDate).getTime() - Date.now() < 7 * 24 * 60 * 60 * 1000 
    : false;

  const isOverdue = content.dueDate 
    ? new Date(content.dueDate).getTime() < Date.now() 
    : false;

  // Submitted State
  if (isSubmitted) {
    return (
      <View className="gap-4">
        <Card className="border-2 border-green-500">
          <CardContent className="items-center p-8">
            <View className="mb-4 rounded-full bg-green-500/10 p-4">
              <Award size={48} className="text-green-500" />
            </View>
            <Text className="mb-2 text-2xl font-bold">Assignment Submitted!</Text>
            <Text className="mb-6 text-center text-muted-foreground">
              Your assignment has been submitted successfully. You'll be notified once it's graded.
            </Text>

            <View className="w-full gap-3">
              <View className="flex-row items-center justify-between rounded-lg bg-muted p-3">
                <Text className="text-sm text-muted-foreground">Submitted At</Text>
                <Text className="font-bold">{new Date().toLocaleString()}</Text>
              </View>
              <View className="flex-row items-center justify-between rounded-lg bg-muted p-3">
                <Text className="text-sm text-muted-foreground">Status</Text>
                <Badge className="bg-yellow-500">
                  <Text className="font-semibold text-white">Pending Review</Text>
                </Badge>
              </View>
              {content.maxPoints && (
                <View className="flex-row items-center justify-between rounded-lg bg-muted p-3">
                  <Text className="text-sm text-muted-foreground">Max Points</Text>
                  <Text className="font-bold">{content.maxPoints}</Text>
                </View>
              )}
            </View>

            <Button className="mt-6 w-full" variant="outline">
              <Text>View Submission</Text>
            </Button>
          </CardContent>
        </Card>
      </View>
    );
  }

  return (
    <View className="gap-4">
      {/* Assignment Info */}
      <Card>
        <CardContent className="p-4">
          <View className="flex-row items-center justify-around">
            {content.dueDate && (
              <View className="items-center">
                <View className={cn(
                  'mb-2 rounded-full p-3',
                  isOverdue ? 'bg-red-500/10' : isDueSoon ? 'bg-orange-500/10' : 'bg-blue-500/10'
                )}>
                  <Calendar size={20} className={cn(
                    isOverdue ? 'text-red-500' : isDueSoon ? 'text-orange-500' : 'text-blue-500'
                  )} />
                </View>
                <Text className="text-xs text-muted-foreground">Due Date</Text>
                <Text className="font-bold">
                  {new Date(content.dueDate).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                  })}
                </Text>
              </View>
            )}
            
            {content.maxPoints && (
              <>
                <View className="h-12 w-px bg-border" />
                <View className="items-center">
                  <View className="mb-2 rounded-full bg-purple-500/10 p-3">
                    <Award size={20} className="text-purple-500" />
                  </View>
                  <Text className="text-xs text-muted-foreground">Max Points</Text>
                  <Text className="font-bold">{content.maxPoints}</Text>
                </View>
              </>
            )}

            <View className="h-12 w-px bg-border" />
            <View className="items-center">
              <View className="mb-2 rounded-full bg-green-500/10 p-3">
                <FileText size={20} className="text-green-500" />
              </View>
              <Text className="text-xs text-muted-foreground">Status</Text>
              <Text className="font-bold">Not Started</Text>
            </View>
          </View>
        </CardContent>
      </Card>

      {/* Due Date Warning */}
      {isOverdue && (
        <Card className="border-2 border-red-500 bg-red-500/5">
          <CardContent className="p-4">
            <View className="flex-row items-center gap-3">
              <Calendar size={20} className="text-red-500" />
              <View className="flex-1">
                <Text className="font-semibold text-red-500">Assignment Overdue</Text>
                <Text className="text-sm text-muted-foreground">
                  The deadline has passed. Submit as soon as possible.
                </Text>
              </View>
            </View>
          </CardContent>
        </Card>
      )}

      {isDueSoon && !isOverdue && (
        <Card className="border-2 border-orange-500 bg-orange-500/5">
          <CardContent className="p-4">
            <View className="flex-row items-center gap-3">
              <Calendar size={20} className="text-orange-500" />
              <View className="flex-1">
                <Text className="font-semibold text-orange-500">Due Soon</Text>
                <Text className="text-sm text-muted-foreground">
                  Less than 7 days remaining to submit this assignment.
                </Text>
              </View>
            </View>
          </CardContent>
        </Card>
      )}

      {/* Instructions */}
      <Card>
        <CardHeader>
          <Text className="text-lg font-bold">Instructions</Text>
        </CardHeader>
        <CardContent className="pt-0">
          <Text className="leading-relaxed text-muted-foreground">
            {content.instructions || content.description || 'No instructions provided.'}
          </Text>
        </CardContent>
      </Card>

      {/* Submission Form */}
      <Card>
        <CardHeader>
          <Text className="text-lg font-bold">Your Submission</Text>
        </CardHeader>
        <CardContent className="gap-4 pt-0">
          {/* Text Area */}
          <View>
            <Text className="mb-2 text-sm font-medium">Written Response</Text>
            <TextInput
              value={submissionText}
              onChangeText={setSubmissionText}
              multiline
              numberOfLines={8}
              placeholder="Type your response here..."
              className="min-h-[200px] rounded-lg border border-border bg-background p-4 text-base text-foreground"
              textAlignVertical="top"
            />
            <Text className="mt-1 text-xs text-muted-foreground">
              {submissionText.split(' ').filter(Boolean).length} words
            </Text>
          </View>

          {/* File Attachments */}
          <View>
            <Text className="mb-2 text-sm font-medium">Attachments (Optional)</Text>
            
            {/* Attached Files */}
            {attachedFiles.length > 0 && (
              <View className="mb-3 gap-2">
                {attachedFiles.map((file, index) => (
                  <View
                    key={index}
                    className="flex-row items-center justify-between rounded-lg border border-border bg-muted p-3"
                  >
                    <View className="flex-1 flex-row items-center gap-2">
                      <FileText size={20} className="text-primary" />
                      <Text className="flex-1" numberOfLines={1}>
                        {file}
                      </Text>
                    </View>
                    <Pressable onPress={() => removeFile(index)}>
                      <X size={20} className="text-muted-foreground" />
                    </Pressable>
                  </View>
                ))}
              </View>
            )}

            <Button variant="outline" className="w-full">
              <View className="flex-row items-center gap-2">
                <Paperclip size={16} className="text-muted-foreground" />
                <Text>Attach Files</Text>
              </View>
            </Button>
          </View>
        </CardContent>
      </Card>

      {/* Submit Button */}
      <Button
        onPress={handleSubmit}
        disabled={!submissionText.trim()}
        className="w-full"
      >
        <View className="flex-row items-center gap-2">
          <Send size={20} className="text-primary-foreground" />
          <Text className="font-semibold text-primary-foreground">Submit Assignment</Text>
        </View>
      </Button>

      <Text className="text-center text-xs text-muted-foreground">
        Make sure to review your work before submitting
      </Text>
    </View>
  );
};