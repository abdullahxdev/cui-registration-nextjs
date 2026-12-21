import 'server-only'; // build fails if a Client Component ever imports this file

// Calls the third-party seat-alert service. PARTNER_API_KEY has no NEXT_PUBLIC_ prefix,
// so Next.js never inlines it into browser JavaScript.
export async function subscribeSeatAlert(code: string, email: string, origin: string) {
  const key = process.env.PARTNER_API_KEY;
  if (!key) throw new Error('PARTNER_API_KEY is not set');
  const res = await fetch(`${process.env.PARTNER_API_URL ?? origin}/api/partner/seat-alerts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-api-key': key },
    body: JSON.stringify({ code, email }),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`Partner API answered ${res.status}`);
  return (await res.json()).data as { code: string; email: string; status: string };
}
