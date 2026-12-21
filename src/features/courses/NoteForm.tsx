'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

export default function NoteForm({ code }: { code: string }) {
  const router = useRouter();
  const [html, setHtml] = useState('');
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const res = await fetch(`/api/courses/${code}/notes`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ html }),
    });
    if (!res.ok) { setError((await res.json()).error?.message ?? 'Could not save the note'); return; }
    setHtml('');
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="space-y-2">
      <Label htmlFor="note">Add a note (basic HTML allowed: b, i, ul, li, a)</Label>
      <textarea id="note" value={html} onChange={(e) => setHtml(e.target.value)} rows={3}
        className="w-full rounded-md border bg-background p-2 text-sm" />
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="submit" size="sm">Post note</Button>
    </form>
  );
}
