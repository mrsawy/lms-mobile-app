import api from '../axios';
import { useAuthStore } from '../store/auth.store';
import { IContent, QuizContentResponse, SubmitQuizDto } from '../types/course/Icontent.interface';

export async function fetchContent(contentId: string): Promise<IContent> {
  const response = await api.get<IContent>(
    `${process.env.EXPO_PUBLIC_API_URL}/course/content/${contentId}`,
    {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${useAuthStore.getState().token}`,
      },
    }
  );
  return response.data;
}

export async function submitQuiz(data: SubmitQuizDto) {
  const response = await api.put<QuizContentResponse>(
    `${process.env.EXPO_PUBLIC_API_URL}/course/content/submit-quiz`,
    data,
    {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${useAuthStore.getState().token}`,
      },
    }
  );
  console.log({ response }, response.data);
  return response.data;
}
