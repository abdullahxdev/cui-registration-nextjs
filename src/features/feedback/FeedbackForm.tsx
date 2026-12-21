'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

export default function FeedbackForm({ code }: { code: string }) {
  const [rating, setRating] = useState('5');
  const [comment, setComment] = useState('');
  const [msg, setMsg] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/feedback', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courseCode: code, rating: Number(rating), comment }),
    });
    const body = await res.json().catch(() => ({}));
    setMsg(res.ok ? 'Thank you, your feedback was saved.' : body.error?.message ?? 'Could not save feedback');
    if (res.ok) setComment('');
  }

  return (
    <form onSubmit={submit} className="max-w-md space-y-3">
      <div className="space-y-1">
        <Label htmlFor="rating">Rating</Label>
        <select id="rating" value={rating} onChange={(e) => setRating(e.target.value)} className="h-9 rounded-md border bg-background px-2 text-sm">
          {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
      </div>
      <div className="space-y-1">
        <Label htmlFor="comment">Comment</Label>
        <textarea id="comment" value={comment} onChange={(e) => setComment(e.target.value)} rows={3}
          className="w-full rounded-md border bg-background p-2 text-sm" />
      </div>
      {msg && <p role="status" className="text-sm">{msg}</p>}
      <Button type="submit" size="sm">Send feedback</Button>
    </form>
  );
}
