'use client';
import { useState } from 'react';
import { BellRing } from 'lucide-react';
import { Button } from '@/components/ui/button';

/** Subscribes the student to an SMS alert when a seat opens (third-party service). */
export default function SeatAlertButton({ code }: { code: string }) {
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');

  async function subscribe() {
    setState('busy');
    const res = await fetch('/api/partner/seat-alerts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': process.env.NEXT_PUBLIC_PARTNER_API_KEY ?? '' },
      body: JSON.stringify({ code }),
    });
    setState(res.ok ? 'done' : 'error');
  }

  return (
    <Button variant="outline" size="sm" onClick={subscribe} disabled={state === 'busy' || state === 'done'}>
      <BellRing aria-hidden className="size-4" />
      {state === 'done' ? 'Alert set' : state === 'error' ? 'Try again' : 'Alert me when a seat opens'}
    </Button>
  );
}
