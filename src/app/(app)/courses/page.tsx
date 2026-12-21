import { Suspense } from 'react';
import type { Metadata } from 'next';
import CourseFilters from '@/features/courses/CourseFilters';
import CourseResults from '@/features/courses/CourseResults';
import CourseTableSkeleton from '@/features/courses/CourseTableSkeleton';
import EmptyState from '@/features/courses/EmptyState';
import { isDepartment } from '@/features/courses/constants';

export const metadata: Metadata = { title: 'Courses' };

type Props = { searchParams: Promise<{ department?: string; q?: string }> };

// Server component: reads URL state, renders the client filter, streams the table.
export default async function CoursesPage({ searchParams }: Props) {
  const { department, q = '' } = await searchParams;
  const filter = { department: isDepartment(department) ? department : null, q: q.trim().slice(0, 60) };
  const unknownDept = department !== undefined && department !== '' && !filter.department;

  return (
    <section aria-labelledby="courses-title" className="space-y-6">
      <div>
        <h1 id="courses-title" className="text-2xl font-semibold tracking-tight">Course catalogue</h1>
        <p className="text-sm text-muted-foreground">Fall 2026 offerings with live seat counts.</p>
      </div>
      <Suspense fallback={null}><CourseFilters /></Suspense>
      {unknownDept ? (
        <EmptyState message={`"${department}" is not a department. Choose CS, SE, AI or DS.`} />
      ) : (
        // key: a new filter shows the skeleton again instead of the old table
        <Suspense key={`${filter.department}|${filter.q}`} fallback={<CourseTableSkeleton />}>
          <CourseResults filter={filter} />
        </Suspense>
      )}
    </section>
  );
}
