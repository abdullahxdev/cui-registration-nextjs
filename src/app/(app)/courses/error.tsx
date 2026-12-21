'use client'; // error boundaries are React class-based boundaries, so they must run in the browser
import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function CoursesError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  // Last-resort boundary for unexpected errors. API errors are handled inline in CourseResults.
  const retry = () => startTransition(() => { router.refresh(); reset(); });

  return (
    <div role="alert" className="flex flex-col items-start gap-3 rounded-xl border border-destructive/40 p-6">
      <div className="flex items-center gap-2 font-medium">
        <AlertTriangle className="size-5 text-destructive" aria-hidden />
        Something went wrong
      </div>
      <p className="text-sm text-muted-foreground">
        Something went wrong while showing the catalogue. Try again or reload the page.
        {error.digest && <span className="block">Reference: {error.digest}</span>}
      </p>
      <Button onClick={retry} disabled={pending}>{pending ? 'Retrying…' : 'Try again'}</Button>
    </div>
  );
}
