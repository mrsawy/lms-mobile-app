// hooks/useCategories.ts
import { useInfiniteQuery, useMutation } from '@tanstack/react-query';
import { getFilteredCategories } from '../action/category.action';
import { ICourseFilters } from '../types/course/ICourse-filters.interface';
import React from 'react';
import { PaginationOptions } from '../types/paginated.interface';

export function useFilteredCategories(filters: PaginationOptions) {
  return useInfiniteQuery({
    queryKey: ['categories', filters],
    queryFn: async ({ pageParam = 1 }: { pageParam?: number }) =>
      await getFilteredCategories({ ...filters, page: pageParam }),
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
