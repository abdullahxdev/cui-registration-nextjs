import { Skeleton } from '@/components/ui/skeleton';

export default function CourseTableSkeleton() {
  return (
    <div role="status" aria-live="polite" className="space-y-3">
      <span className="sr-only">Loading courses…</span>
      <Skeleton className="h-8 w-full" />
      {Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-10 w-full" />)}
    </div>
  );
}
