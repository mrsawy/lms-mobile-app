import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { fetchCourses } from '../action/course.action';
import { PaginationOptions } from '../types/paginated.interface';
import { fetchEnrollments, fetchSingleDetailedEnrollment } from '../action/enrollment.action';

export const enrollmentKeys = {
  all: ['enrollments'] as const,
  options: (options: PaginationOptions) => [...enrollmentKeys.all, options],
  single: (id: string) => [...enrollmentKeys.all, id],
};

export function useEnrollments(options: PaginationOptions = { page: 1, limit: 20 }) {
  return useInfiniteQuery({
    queryKey: enrollmentKeys.options(options),
    queryFn: async ({ pageParam = 1 }: { pageParam?: number }) =>
      await fetchEnrollments({ ...options, page: pageParam }),
    getNextPageParam: (lastPage: any) => {
      if (lastPage && lastPage.hasNextPage) {
        return lastPage.page + 1;
      }
      return undefined;
    },
    initialPageParam: 1,
    // staleTime: 5 * 60 * 1000,
    // refetchOnWindowFocus: true,
  });
}

export function useEnrollment(id: string) {
  return useQuery({
    queryKey: enrollmentKeys.single(id),
    queryFn: async () => await fetchSingleDetailedEnrollment(id),
    staleTime: 5 * 60 * 1000,
    // refetchOnWindowFocus: true,
  });
}
