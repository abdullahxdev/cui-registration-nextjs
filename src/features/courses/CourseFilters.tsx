'use client';
import { useEffect, useState, useTransition } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DEPARTMENTS, DEPARTMENT_NAMES } from './constants';

/**
 * Filters live in the URL (URL state): shareable, back-button safe, and the server
 * component reads them from searchParams. This component only writes the URL.
 */
export default function CourseFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [q, setQ] = useState(params.get('q') ?? '');

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    const qs = next.toString();
    startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  };

  // Debounce the text search so we do not hit the API on every key press.
  useEffect(() => {
    if (q === (params.get('q') ?? '')) return;
    const t = setTimeout(() => update('q', q.trim()), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <div className="space-y-1.5">
        <Label htmlFor="department">Department</Label>
        <select id="department" value={params.get('department') ?? ''}
          onChange={e => update('department', e.target.value)}
          className="h-9 rounded-md border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
          <option value="">All departments</option>
          {DEPARTMENTS.map(d => <option key={d} value={d}>{DEPARTMENT_NAMES[d]}</option>)}
        </select>
      </div>
      <div className="space-y-1.5 sm:w-72">
        <Label htmlFor="q">Search</Label>
        <Input id="q" type="search" placeholder="Title or code" value={q} onChange={e => setQ(e.target.value)} />
      </div>
      <p aria-live="polite" className="h-5 text-sm text-muted-foreground sm:pb-2">{pending ? 'Updating…' : ''}</p>
    </div>
  );
}
