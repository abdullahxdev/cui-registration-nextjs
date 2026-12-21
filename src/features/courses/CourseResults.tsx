import { ApiError } from '@/lib/api';
import { getCourses, type CourseFilter } from './api';
import CourseTable from './CourseTable';
import CourseLoadError from './CourseLoadError';
import EmptyState from './EmptyState';
import { DEPARTMENT_NAMES } from './constants';

/** Async server component: fetches with the URL filters. Known API errors render an inline retry; anything else goes to error.tsx. */
export default async function CourseResults({ filter }: { filter: CourseFilter }) {
  let courses;
  try {
    courses = await getCourses(filter);
  } catch (err) {
    if (err instanceof ApiError) return <CourseLoadError message={err.message} />;
    throw err;
  }
  if (courses.length === 0) {
    const parts = [filter.department && DEPARTMENT_NAMES[filter.department], filter.q && `"${filter.q}"`].filter(Boolean);
    return <EmptyState message={`Nothing found for ${parts.join(' and ') || 'this filter'}. Try another department or search.`} />;
  }
  return <CourseTable courses={courses} />;
}
