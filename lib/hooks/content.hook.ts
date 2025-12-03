import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchContent, submitQuiz } from '../action/content.action';
import { QuizContentResponse, SubmitQuizDto } from '../types/course/Icontent.interface';
import { enrollmentKeys } from './enrollments.hook';
import { Alert } from 'react-native';


export const contentKeys = {
  all: ['content'] as const,
  single: (id: string) => [...contentKeys.all, id],
};

export function useContent(id: string) {
  return useQuery({
    queryKey: contentKeys.single(id),
    queryFn: async () => {
      const response = await fetchContent(id);
      return response;
    },
    staleTime: 5 * 60 * 1000,
    // refetchOnWindowFocus: true,
  });
}






interface UseSubmitQuizOptions {
  onSuccess?: (data: QuizContentResponse) => void;
  onError?: (error: Error) => void;
  enrollmentId: string;
}

export function useSubmitQuiz({ onSuccess, onError, enrollmentId }: UseSubmitQuizOptions) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: SubmitQuizDto) => submitQuiz(data),
    onSuccess: (data) => {
      // Invalidate and refetch relevant queries
      // queryClient.invalidateQueries({ queryKey: contentKeys.single(data.)});
      queryClient.invalidateQueries({ queryKey: enrollmentKeys.single(enrollmentId) });
      
      if (onSuccess) {
        onSuccess(data);
      }
    },
    onError: (error: Error) => {
      // console.error('Quiz submission error:', error);
      // Alert.alert('Error', error.message || 'Failed to submit quiz');
      
      if (onError) {
        onError(error);
      }
    },
  });
}