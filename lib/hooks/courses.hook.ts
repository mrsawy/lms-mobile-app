// hooks/useCourses.ts
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { ICourseFilters } from '../types/course/ICourse-filters.interface';
import { fetchCourses } from '../action/course.action';
import { fetchSingleCourse, fetchSingleDetailedEnrollment } from '../action/enrollment.action';

// Query keys
export const courseKeys = {
  all: ['course'] as const,
  filters: (filters: ICourseFilters) => [...courseKeys.all, filters],
  singleCourse: (id: string) => [...courseKeys.all, id],
};

export function useCourses(filters: ICourseFilters) {
  return useInfiniteQuery<any, Error, any, (string | ICourseFilters)[], number>({
    queryKey: courseKeys.filters(filters),
    queryFn: async ({ pageParam = 1 }: { pageParam?: number }) =>
      await fetchCourses({ ...filters, page: pageParam }),
    getNextPageParam: (lastPage: any) => {
      if (lastPage && lastPage.hasNextPage) {
        return lastPage.page + 1;
      }
      return undefined;
    },
    initialPageParam: 1,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Custom hook for fetching content by module ID
export function useEnrolledCourse(id: string) {
  return useQuery({
    queryKey: courseKeys.singleCourse(id),
    queryFn: async () => {
      const response = await fetchSingleDetailedEnrollment(id);

      return response;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useCourse(id: string) {
  return useQuery({
    queryKey: courseKeys.singleCourse(id),
    queryFn: async () => {
      const response = await fetchSingleCourse(id);

      return response;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
