import api from '../axios';
import { API_URL } from '../constants/server';
import { useAuthStore } from '../store/auth.store';
import { IContent } from '../types/course/Icontent.interface';
import { ICourseFilters } from '../types/course/ICourse-filters.interface';
import { ICourse } from '../types/course/ICourse.interface';
import { Paginated } from '../types/paginated.interface';

export async function fetchCourses(filters: ICourseFilters): Promise<Paginated<ICourse>> {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.append(key, String(value));
    }
  });
  const response = await api.get<Paginated<ICourse>>(
    `${process.env.EXPO_PUBLIC_API_URL}/course?${params.toString()}`,
    {
      headers: {
        'Content-Type': 'application/json',
      },
    }
  );
  console.log({ response });
  return response.data;
}
