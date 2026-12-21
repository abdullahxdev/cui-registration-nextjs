'use client';
import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';

/** Shown when the CRS API fails. Retry re-runs the server render for the same URL. */
export default function CourseLoadError({ message }: { message: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <div role="alert" className="flex flex-col items-start gap-3 rounded-xl border border-destructive/40 p-6">
      <div className="flex items-center gap-2 font-medium">
        <AlertTriangle className="size-5 text-destructive" aria-hidden />
        Courses could not be loaded
      </div>
      <p className="text-sm text-muted-foreground">{message} Check that the CRS API is running, then try again.</p>
      <Button onClick={() => startTransition(() => router.refresh())} disabled={pending}>
        {pending ? 'Retrying…' : 'Try again'}
      </Button>
    </div>
  );
}
