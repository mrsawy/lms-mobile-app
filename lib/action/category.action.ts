import api from '../axios';
import { ICategory } from '../types/course/ICategory.interface';
import { ICourseFilters } from '../types/course/ICourse-filters.interface';
import { Paginated } from '../types/paginated.interface';

export async function getFilteredCategories(
  filters: ICourseFilters
): Promise<Paginated<ICategory>> {
  const params = new URLSearchParams();

  if (filters.search) {
    params.append('search', filters.search);
  }
  params.append('page', String(filters.page || 1));
  params.append('limit', String(filters.limit || 10));

  const response = await api.get(
    `${process.env.EXPO_PUBLIC_API_URL}/category/filtered?${params.toString()}`,
    {
      headers: {
        'Content-Type': 'application/json',
      },
    }
  );
  return response.data;
}


