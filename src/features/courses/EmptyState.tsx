import Link from 'next/link';
import { SearchX } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function EmptyState({ message }: { message: string }) {
  return (
    <div role="status" className="flex flex-col items-center gap-3 rounded-xl border border-dashed p-10 text-center">
      <SearchX className="size-8 text-muted-foreground" aria-hidden />
      <p className="font-medium">No courses match</p>
      <p className="text-sm text-muted-foreground">{message}</p>
      <Button asChild variant="outline" size="sm"><Link href="/courses">Clear filters</Link></Button>
    </div>
  );
}
