import api from '../axios';
import { API_URL } from '../constants/server';
import { useAuthStore } from '../store/auth.store';
import { ICourseFilters } from '../types/course/ICourse-filters.interface';
import { ICourse, ICourseOverview } from '../types/course/ICourse.interface';
import { IEnrollment } from '../types/IEnrollment.interface';
import { Paginated, PaginationOptions } from '../types/paginated.interface';

export async function fetchEnrollments(
  options: PaginationOptions
): Promise<Paginated<IEnrollment>> {
  try {
    const params = new URLSearchParams();

    Object.entries(options).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, String(value));
      }
    });

    const response = await api.get<Paginated<IEnrollment>>(
      `${process.env.EXPO_PUBLIC_API_URL}/enrollment?${params.toString()}`,
      {
        headers: {
          'Content-Type': 'application/json',
          // Add auth token if needed
          Authorization: `Bearer ${useAuthStore.getState().token}`,
        },
      }
    );

    const result = response.data;

    return result;
  } catch (error: any) {
    console.log({ error });
    throw new Error(error.message ? error.message : 'something went wrong !');
  }
}

export async function fetchSingleDetailedEnrollment(
  enrollmentId: string
): Promise<{ course: ICourseOverview; enrollment: IEnrollment }> {
  const response = await api.get<{ data: { course: ICourseOverview; enrollment: IEnrollment } }>(
    `${process.env.EXPO_PUBLIC_API_URL}/enrollment/${enrollmentId}`,
    {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${useAuthStore.getState().token}`,
      },
    }
  );
  console.log('response.data.data=========>', response.data);

  return response.data.data;
}

export async function toggleContentComplete(
  enrollmentId: string,
  contentId: string,
  completed: boolean
) {
  const response = await api.patch(
    `${process.env.EXPO_PUBLIC_API_URL}/enrollment/toggle-content-complete`,
    {
      enrollmentId,
      contentId,
      completed,
    },
    {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${useAuthStore.getState().token}`,
      },
    }
  );

  return response.data;
}

export async function fetchSingleCourse(courseId: string) {
  const response = await api.get<ICourseOverview>(`${process.env.EXPO_PUBLIC_API_URL}/course/${courseId}`, {
    headers: {
      'Content-Type': 'application/json',
    },
  });

  return response.data;
}
