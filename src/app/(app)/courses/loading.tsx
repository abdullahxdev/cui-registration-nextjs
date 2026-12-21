import { Skeleton } from '@/components/ui/skeleton';
import CourseTableSkeleton from '@/features/courses/CourseTableSkeleton';

// Shown by the route's Suspense boundary while the page first loads.
export default function Loading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2"><Skeleton className="h-7 w-56" /><Skeleton className="h-4 w-72" /></div>
      <Skeleton className="h-9 w-80" />
      <CourseTableSkeleton />
    </div>
  );
}
