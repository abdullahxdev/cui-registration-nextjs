import 'server-only';
import { apiGet } from '@/lib/api';
import type { Department } from './constants';

export type Course = {
  code: string;
  title: string;
  department: Department;
  creditHours: number;
  capacity: number;
  enrolled: number;
  instructor: string;
};

type CoursePage = { data: Course[]; meta: { page: number; limit: number; total: number; totalPages: number } };

export type CourseFilter = { department: Department | null; q: string };

/** Course list for the catalogue. Tagged so a mutation can revalidateTag('courses'). */
export async function getCourses({ department, q }: CourseFilter): Promise<Course[]> {
  const qs = new URLSearchParams({ limit: '50' });
  if (department) qs.set('department', department);
  if (q) qs.set('q', q);
  const page = await apiGet<CoursePage>(`/api/v1/courses?${qs}`, { next: { tags: ['courses'], revalidate: 30 } });
  return page.data;
}

export const seatsLeft = (c: Pick<Course, 'capacity' | 'enrolled'>) => Math.max(0, c.capacity - c.enrolled);
