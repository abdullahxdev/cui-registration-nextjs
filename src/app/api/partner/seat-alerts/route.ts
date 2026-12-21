import { NextResponse } from 'next/server';

// Stands in for the third-party "seat alert" SMS service the department pays for.
// Every call with a valid key costs money, so the key must stay secret.
const subscriptions: { code: string; email: string }[] = [];

export async function POST(req: Request) {
  if (req.headers.get('x-api-key') !== process.env.PARTNER_API_KEY) {
    return NextResponse.json({ error: { code: 'INVALID_API_KEY', message: 'Unknown API key' } }, { status: 401 });
  }
  const { code, email } = await req.json().catch(() => ({}));
  subscriptions.push({ code, email });
  return NextResponse.json({ data: { code, email, status: 'subscribed' } }, { status: 201 });
}
