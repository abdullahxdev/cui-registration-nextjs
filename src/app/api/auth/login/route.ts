import { NextResponse } from 'next/server';
import { findUserByEmail, verifyPassword } from '@/server/db';
import { createSessionToken, sessionCookie } from '@/lib/session';

export async function POST(req: Request) {
  const { email, password } = await req.json().catch(() => ({}));
  const user = typeof email === 'string' ? findUserByEmail(email) : undefined;
  if (!user || typeof password !== 'string' || !verifyPassword(user, password)) {
    return NextResponse.json({ error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' } }, { status: 401 });
  }
  const token = await createSessionToken({ sub: user.id, email: user.email, role: user.role });
  const res = NextResponse.json({ user: { name: user.name, email: user.email, role: user.role } });
  res.cookies.set(sessionCookie(token));
  return res;
}
