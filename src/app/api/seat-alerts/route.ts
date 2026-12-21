import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSession } from '@/lib/session';
import { subscribeSeatAlert } from '@/server/partner';

const Body = z.object({ code: z.string().regex(/^[A-Z]{3}[0-9]{3}$/) }).strict();

// The browser calls this route; this route calls the paid partner API with the secret key.
// The key never leaves the server.
export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Log in first' } }, { status: 401 });

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: { code: 'VALIDATION_FAILED', message: 'code must look like CSC337' } }, { status: 400 });

  const result = await subscribeSeatAlert(parsed.data.code, session.email, new URL(req.url).origin);
  return NextResponse.json({ data: result }, { status: 201 });
}
