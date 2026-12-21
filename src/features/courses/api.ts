import 'server-only';
import { courses } from '@/server/db';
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

export type CourseFilter = { department: Department | null; q: string };

/** Course list for the catalogue, read from the server-only data module. */
export async function getCourses({ department, q }: CourseFilter): Promise<Course[]> {
  const needle = q.toLowerCase();
  return courses.filter((c) => (!department || c.department === department)
    && (!needle || c.title.toLowerCase().includes(needle) || c.code.toLowerCase().includes(needle)));
}

export const seatsLeft = (c: Pick<Course, 'capacity' | 'enrolled'>) => Math.max(0, c.capacity - c.enrolled);
