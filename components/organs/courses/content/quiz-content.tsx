import { View, Pressable, ScrollView, Alert } from 'react-native';
import React, { useState, useEffect } from 'react';
import {
  Clock,
  CheckCircle2,
  Award,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  CalendarClock,
} from 'lucide-react-native';
import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/atoms/card';
import { Badge } from '@/components/atoms/badge';
import { Progress } from '@/components/atoms/progress';
import { cn } from '@/lib/utils';
import { IContent } from '@/lib/types/course/Icontent.interface';

import { useRouter } from 'expo-router';
import { useSubmitQuiz } from '@/lib/hooks/content.hook';
import { useQuizTimer } from '@/lib/hooks/quiz.hook';
import useGeneralStore from '@/lib/store/general.store';
import { Toast } from 'toastify-react-native';

interface QuizContentProps {
  content: IContent;
  enrollmentId: string;
  isComplete?: boolean;
}

export const QuizContent = ({ content, enrollmentId, isComplete = false }: QuizContentProps) => {
  const router = useRouter();
  const [selectedAnswers, setSelectedAnswers] = useState<{ [key: number]: number }>({});
  const [isSubmitted, setIsSubmitted] = useState(isComplete);
  const [quizStarted, setQuizStarted] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  const totalQuestions = content.questions?.length || 0;
  const currentQuestion = content.questions?.[currentQuestionIndex];

  // Initialize timer hook
  const { timeRemaining, hasStarted, isExpired, startTimer, getElapsedSeconds, clearTimer } =
    useQuizTimer(content._id, content.quizDurationInMinutes || 0);

  // Check quiz date validity
  const now = new Date();
  const quizStartDate = content.quizStartDate ? new Date(content.quizStartDate) : null;
  const quizEndDate = content.quizEndDate ? new Date(content.quizEndDate) : null;
  
  const isBeforeStartDate = quizStartDate && now < quizStartDate;
  const isPastEndDate = quizEndDate && now > quizEndDate;
  const isWithinQuizPeriod = !isBeforeStartDate && !isPastEndDate;

  // Submit quiz mutation
  const submitQuizMutation = useSubmitQuiz({
    enrollmentId,
    onSuccess: async (data) => {
      setIsSubmitted(true);
      await clearTimer();
      Alert.alert('Success!', `Quiz submitted successfully! Score: ${data.result.score}%`, [
        { text: 'OK' },
      ]);
    },
    onError: (error) => {
      console.error('Quiz submission failed:', error);
    },
  });

  // Start timer when quiz starts
  useEffect(() => {
    if (quizStarted && content.quizDurationInMinutes && !isComplete) {
      startTimer();
    }
  }, [quizStarted, content.quizDurationInMinutes, isComplete, startTimer]);

  // Auto-submit when time expires
  useEffect(() => {
    if (isExpired && !isSubmitted && !submitQuizMutation.isPending) {
      Alert.alert('Time Expired', 'Your time is up! The quiz will be submitted automatically.', [
        {
          text: 'OK',
          onPress: () => handleAutoSubmit(),
        },
      ]);
    }
  }, [isExpired, isSubmitted, submitQuizMutation.isPending]);

  const handleAutoSubmit = async () => {
    await handleQuizSubmit();
  };

  const handleSubmit = () => {
    // Check if quiz period has ended
    if (isPastEndDate) {
      Alert.alert('Quiz Closed', 'This quiz has ended and can no longer accept submissions.', [
        { text: 'OK' },
      ]);
      return;
    }

    // Check if timer has expired
    if (isExpired) {
      Alert.alert('Time Expired', 'The time limit for this quiz has expired.', [
        { text: 'OK' },
      ]);
      return;
    }

    if (getAnsweredCount() !== totalQuestions) {
      Alert.alert('Incomplete Quiz', 'Please answer all questions before submitting.', [
        { text: 'OK' },
      ]);
      return;
    }

    Alert.alert(
      'Submit Quiz',
      'Are you sure you want to submit your answers? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Submit', onPress: handleQuizSubmit, style: 'destructive' },
      ]
    );
  };

  const handleQuizSubmit = async () => {
    if (submitQuizMutation.isPending) return;

    try {
      useGeneralStore.setState({ generalIsLoading: true });
      // Convert answers to the required format
      const formattedAnswers = Object.entries(selectedAnswers).map(
        ([questionIndex, selectedOption]) => ({
          questionIndex: parseInt(questionIndex),
          selectedOption: selectedOption,
        })
      );

      const elapsed = await getElapsedSeconds();

      const submissionData = {
        quizId: content._id,
        answers: formattedAnswers,
        timeTakenInSeconds: elapsed,
        enrollmentId,
      };

      await submitQuizMutation.mutateAsync(submissionData);
      Toast.success('Quiz submitted Successfully !');
    } catch (error: any) {
      console.error('Quiz submission error:', { error });
      Toast.error(error.response.data.message ? error.response.data.message : 'Error submitting the quiz !');
    } finally {
      useGeneralStore.setState({ generalIsLoading: false });
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleQuestionNavigate = (index: number) => {
    setCurrentQuestionIndex(index);
  };

  const handleAnswerSelect = (answerIndex: number) => {
    // Disable answer selection if time expired or past end date
    if (isExpired || isPastEndDate) {
      return;
    }
    setSelectedAnswers({ ...selectedAnswers, [currentQuestionIndex]: answerIndex });
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getAnsweredCount = () => {
    return Object.keys(selectedAnswers).length;
  };

  const isQuestionAnswered = (index: number) => {
    return selectedAnswers.hasOwnProperty(index);
  };

  // Quiz Not Yet Started Screen
  if (isBeforeStartDate) {
    return (
      <View className="gap-4">
        <Card className="border-2 border-blue-500">
          <CardContent className="items-center p-8">
            <View className="mb-4 rounded-full bg-blue-500/10 p-4">
              <CalendarClock size={48} className="text-blue-500" />
            </View>
            <Text className="mb-2 text-2xl font-bold">Quiz Not Yet Available</Text>
            <Text className="mb-6 text-center text-muted-foreground">
              This quiz will be available starting:
            </Text>
            <View className="mb-6 w-full gap-3">
              <View className="flex-row items-center justify-between rounded-lg bg-muted p-3">
                <Text className="text-sm text-muted-foreground">Start Date</Text>
                <Text className="font-bold">{formatDate(quizStartDate!)}</Text>
              </View>
              {quizEndDate && (
                <View className="flex-row items-center justify-between rounded-lg bg-muted p-3">
                  <Text className="text-sm text-muted-foreground">End Date</Text>
                  <Text className="font-bold">{formatDate(quizEndDate)}</Text>
                </View>
              )}
            </View>
            <Button variant="outline" onPress={() => router.back()} className="w-full">
              <Text>Back to Course</Text>
            </Button>
          </CardContent>
        </Card>
      </View>
    );
  }

  // Quiz Ended Screen
  if (isPastEndDate && !isSubmitted) {
    return (
      <View className="gap-4">
        <Card className="border-2 border-red-500">
          <CardContent className="items-center p-8">
            <View className="mb-4 rounded-full bg-red-500/10 p-4">
              <AlertCircle size={48} className="text-red-500" />
            </View>
            <Text className="mb-2 text-2xl font-bold">Quiz Has Ended</Text>
            <Text className="mb-6 text-center text-muted-foreground">
              This quiz ended on {formatDate(quizEndDate!)} and is no longer accepting submissions.
            </Text>
            <Button variant="outline" onPress={() => router.back()} className="w-full">
              <Text>Back to Course</Text>
            </Button>
          </CardContent>
        </Card>
      </View>
    );
  }

  // Quiz Start Screen
  if (!quizStarted) {
    return (
      <View className="gap-4">
        <Card className="border-2 border-primary">
          <CardContent className="items-center p-8">
            <View className="mb-4 rounded-full bg-primary/10 p-4">
              <AlertCircle size={48} className="text-primary" />
            </View>
            <Text className="mb-2 text-2xl font-bold">Ready to Start?</Text>
            <Text className="mb-6 text-center text-muted-foreground">
              {content.quizDurationInMinutes
                ? `You have ${content.quizDurationInMinutes} minutes to complete this quiz.`
                : 'This quiz has no time limit.'}{' '}
              Make sure you're ready before starting.
            </Text>

            <View className="mb-6 w-full gap-3">
              <View className="flex-row items-center justify-between rounded-lg bg-muted p-3">
                <Text className="text-sm text-muted-foreground">Questions</Text>
                <Text className="font-bold">{totalQuestions}</Text>
              </View>
              {content.quizDurationInMinutes && (
                <View className="flex-row items-center justify-between rounded-lg bg-muted p-3">
                  <Text className="text-sm text-muted-foreground">Time Limit</Text>
                  <Text className="font-bold">{content.quizDurationInMinutes} minutes</Text>
                </View>
              )}
              {quizEndDate && (
                <View className="flex-row items-center justify-between rounded-lg bg-muted p-3">
                  <Text className="text-sm text-muted-foreground">Must Submit By</Text>
                  <Text className="font-bold text-orange-500">{formatDate(quizEndDate)}</Text>
                </View>
              )}
            </View>

            <Button onPress={() => setQuizStarted(true)} className="w-full">
              <Text className="font-semibold text-primary-foreground">Start Quiz</Text>
            </Button>
          </CardContent>
        </Card>
      </View>
    );
  }

  // Quiz Completed Screen
  if (isSubmitted) {
    return (
      <View className="gap-4">
        <Card className="border-2 border-green-500">
          <CardContent className="items-center p-8">
            <View className="mb-4 rounded-full bg-green-500/10 p-4">
              <Award size={48} className="text-green-500" />
            </View>

            <Text className="mb-2 text-2xl font-bold">Quiz Submitted! 🎉</Text>
            <Text className="mb-6 text-center text-muted-foreground">
              Your quiz has been submitted successfully. You'll be notified once it's graded.
            </Text>

            <View className="w-full gap-3">
              <View className="flex-row items-center justify-between rounded-lg bg-muted p-3">
                <Text className="text-sm text-muted-foreground">Questions Answered</Text>
                <Text className="font-bold">
                  {getAnsweredCount()} / {totalQuestions}
                </Text>
              </View>
              <View className="flex-row items-center justify-between rounded-lg bg-muted p-3">
                <Text className="text-sm text-muted-foreground">Status</Text>
                <Badge className="bg-green-500">
                  <Text className="font-semibold text-white">Completed</Text>
                </Badge>
              </View>
            </View>

            <Button className="mt-6 w-full" variant="outline" onPress={() => router.back()}>
              <Text>Back to Course</Text>
            </Button>
          </CardContent>
        </Card>
      </View>
    );
  }

  // Determine if submission should be disabled
  const isSubmissionDisabled = isExpired || isPastEndDate || submitQuizMutation.isPending || getAnsweredCount() !== totalQuestions;

  // Quiz Questions Screen
  return (
    <View className="gap-4">
      {/* Timer Card */}
      {content.quizDurationInMinutes && timeRemaining !== null && (
        <Card
          className={cn(
            'border-2',
            isExpired ? 'border-red-500' : timeRemaining <= 300 ? 'border-orange-500' : 'border-primary'
          )}>
          <CardContent className="p-4">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-2">
                <Clock
                  size={20}
                  className={isExpired ? 'text-red-500' : timeRemaining <= 300 ? 'text-orange-500' : 'text-primary'}
                />
                <Text className="font-medium">
                  {isExpired ? 'Time Expired' : 'Time Remaining'}
                </Text>
              </View>
              <Text
                className={cn(
                  'text-2xl font-bold',
                  isExpired
                    ? 'text-red-500'
                    : timeRemaining <= 60
                      ? 'text-destructive'
                      : timeRemaining <= 300
                        ? 'text-orange-500'
                        : ''
                )}>
                {isExpired ? '0:00' : formatTime(timeRemaining)}
              </Text>
            </View>
          </CardContent>
        </Card>
      )}

      {/* Quiz End Date Warning */}
      {quizEndDate && !isPastEndDate && (
        <Card className="border-2 border-blue-500 bg-blue-500/5">
          <CardContent className="p-4">
            <View className="flex-row items-center gap-3">
              <CalendarClock size={20} className="text-blue-500" />
              <View className="flex-1">
                <Text className="font-semibold text-blue-500">Quiz Deadline</Text>
                <Text className="text-sm text-muted-foreground">
                  Must be submitted by {formatDate(quizEndDate)}
                </Text>
              </View>
            </View>
          </CardContent>
        </Card>
      )}

      {/* Time Expired Warning */}
      {isExpired && (
        <Card className="border-2 border-red-500 bg-red-500/5">
          <CardContent className="p-4">
            <View className="flex-row items-center gap-3">
              <AlertCircle size={20} className="text-red-500" />
              <View className="flex-1">
                <Text className="font-semibold text-red-500">Time Has Expired!</Text>
                <Text className="text-sm text-muted-foreground">
                  The time limit for this quiz has been reached. No further changes can be made.
                </Text>
              </View>
            </View>
          </CardContent>
        </Card>
      )}

      {/* Low Time Warning */}
      {timeRemaining !== null && timeRemaining <= 300 && timeRemaining > 0 && !isExpired && (
        <Card className="border-2 border-orange-500 bg-orange-500/5">
          <CardContent className="p-4">
            <View className="flex-row items-center gap-3">
              <AlertCircle size={20} className="text-orange-500" />
              <View className="flex-1">
                <Text className="font-semibold text-orange-500">Time Running Out!</Text>
                <Text className="text-sm text-muted-foreground">
                  Only {formatTime(timeRemaining)} remaining. Submit soon!
                </Text>
              </View>
            </View>
          </CardContent>
        </Card>
      )}

      {/* Question Navigation Bar */}
      <Card>
        <CardContent className="p-4">
          <View className="mb-3 flex-row items-center justify-between">
            <Text className="text-sm font-medium">Question Progress</Text>
            <Text className="text-sm text-muted-foreground">
              {getAnsweredCount()} / {totalQuestions} answered
            </Text>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-2">
            <View className="flex-row gap-2">
              {content.questions?.map((_, index) => (
                <Pressable
                  key={index}
                  onPress={() => handleQuestionNavigate(index)}
                  className={cn(
                    'h-10 w-10 items-center justify-center rounded-lg border-2',
                    currentQuestionIndex === index && 'border-primary',
                    isQuestionAnswered(index)
                      ? 'border-green-500 bg-green-500'
                      : 'border-border bg-muted',
                    currentQuestionIndex === index &&
                      isQuestionAnswered(index) &&
                      'border-green-600'
                  )}>
                  <Text
                    className={cn(
                      'font-bold',
                      isQuestionAnswered(index) ? 'text-white' : 'text-foreground',
                      currentQuestionIndex === index && !isQuestionAnswered(index) && 'text-primary'
                    )}>
                    {index + 1}
                  </Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>

          <Progress value={(getAnsweredCount() / totalQuestions) * 100} className="h-2" />
        </CardContent>
      </Card>

      {/* Current Question */}
      {currentQuestion && (
        <Card>
          <CardHeader className="pb-3">
            <View className="flex-row items-center justify-between">
              <Badge className="bg-primary">
                <Text className="font-bold text-primary-foreground">
                  Question {currentQuestionIndex + 1} of {totalQuestions}
                </Text>
              </Badge>
              {isQuestionAnswered(currentQuestionIndex) && (
                <Badge className="bg-green-500">
                  <View className="flex-row items-center gap-1">
                    <CheckCircle2 size={12} className="text-white" />
                    <Text className="text-xs font-semibold text-white">Answered</Text>
                  </View>
                </Badge>
              )}
            </View>
          </CardHeader>
          <CardContent className="gap-4 pt-0">
            {/* Question Text */}
            <View className="rounded-lg bg-muted/50 p-4">
              <Text className="text-lg font-semibold leading-relaxed">
                {currentQuestion.questionText}
              </Text>
            </View>

            {/* Answer Options */}
            <View className="gap-3">
              {currentQuestion.options.map((option, optionIndex) => (
                <Pressable
                  key={optionIndex}
                  onPress={() => handleAnswerSelect(optionIndex)}
                  disabled={isExpired || isPastEndDate}
                  className={cn(
                    'rounded-xl border-2 p-4',
                    selectedAnswers[currentQuestionIndex] === optionIndex
                      ? 'border-primary bg-primary/10'
                      : 'border-border bg-card',
                    (isExpired || isPastEndDate) && 'opacity-50'
                  )}>
                  <View className="flex-row items-center gap-3">
                    <View
                      className={cn(
                        'h-6 w-6 items-center justify-center rounded-full border-2',
                        selectedAnswers[currentQuestionIndex] === optionIndex
                          ? 'border-primary bg-primary'
                          : 'border-muted-foreground'
                      )}>
                      {selectedAnswers[currentQuestionIndex] === optionIndex && (
                        <View className="h-3 w-3 rounded-full bg-white" />
                      )}
                    </View>
                    <Text
                      className={cn(
                        'flex-1 text-base',
                        selectedAnswers[currentQuestionIndex] === optionIndex && 'font-medium'
                      )}>
                      {option}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </View>
          </CardContent>
        </Card>
      )}

      {/* Navigation Buttons */}
      <View className="flex-row justify-center gap-3">
        <Button
          onPress={handlePrevious}
          disabled={currentQuestionIndex === 0}
          variant="outline"
          className="min-w-32">
          <View className="flex-row items-center gap-2">
            <ChevronLeft size={20} className="text-foreground" />
            <Text>Previous</Text>
          </View>
        </Button>

        {currentQuestionIndex === totalQuestions - 1 ? (
          <Button
            onPress={handleSubmit}
            disabled={isSubmissionDisabled}
            className="min-w-32">
            <Text className="font-semibold text-primary-foreground">
              {submitQuizMutation.isPending ? 'Submitting...' : 'Submit Quiz'}
            </Text>
          </Button>
        ) : (
          <Button onPress={handleNext} className="min-w-32">
            <View className="flex-row items-center gap-2">
              <Text className="font-semibold text-primary-foreground">Next</Text>
              <ChevronRight size={20} className="text-primary-foreground" />
            </View>
          </Button>
        )}
      </View>

      {/* Submit Warning - Unanswered Questions */}
      {currentQuestionIndex === totalQuestions - 1 && getAnsweredCount() !== totalQuestions && !isExpired && !isPastEndDate && (
        <Card className="border-2 border-orange-500 bg-orange-500/5">
          <CardContent className="p-4">
            <View className="flex-row items-center gap-3">
              <AlertCircle size={20} className="text-orange-500" />
              <View className="flex-1">
                <Text className="font-semibold text-orange-500">Unanswered Questions</Text>
                <Text className="text-sm text-muted-foreground">
                  Please answer all questions before submitting the quiz.
                </Text>
              </View>
            </View>
          </CardContent>
        </Card>
      )}
    </View>
  );
};