import { NextResponse } from 'next/server';
import { z } from 'zod';
import { findUserByEmail, verifyPassword } from '@/server/db';
import { createSessionToken, sessionCookie } from '@/lib/session';
import { apiError, readJson } from '@/lib/http';
import { clientIp, rateLimit, rateLimitHeaders, resetRateLimit } from '@/lib/rate-limit';

const LoginInput = z.object({ email: z.string().email().max(200), password: z.string().min(1).max(200) });

// 5 attempts per minute per IP and email: slows down password guessing.
const LIMIT = 5;
const WINDOW_MS = 60_000;

export async function POST(req: Request) {
  const body = await readJson(req);
  const email = typeof (body as { email?: unknown })?.email === 'string' ? (body as { email: string }).email.toLowerCase() : '';
  const ip = clientIp(req);
  // two limits: one account from one IP, and one IP across many accounts (password spraying)
  const perAccount = rateLimit(`login:${ip}:${email}`, LIMIT, WINDOW_MS);
  const perIp = rateLimit(`login-ip:${ip}`, LIMIT * 4, WINDOW_MS);
  const rl = !perAccount.ok ? perAccount : perIp;
  if (!perAccount.ok || !perIp.ok) {
    const res = apiError(429, 'TOO_MANY_REQUESTS', `Too many login attempts. Try again in ${rl.retryAfterSec} seconds.`);
    res.headers.set('Retry-After', String(rl.retryAfterSec));
    for (const [k, v] of Object.entries(rateLimitHeaders(rl))) res.headers.set(k, v);
    return res;
  }

  const parsed = LoginInput.safeParse(body);
  const user = parsed.success ? findUserByEmail(parsed.data.email) : undefined;
  if (!parsed.success || !user || !verifyPassword(user, parsed.data.password)) {
    // same answer for unknown email and wrong password (no user enumeration)
    return apiError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  }
  resetRateLimit(`login:${ip}:${email}`); // a successful login clears the account's counter
  const token = await createSessionToken({ sub: user.id, email: user.email, role: user.role });
  const res = NextResponse.json({ user: { name: user.name, email: user.email, role: user.role } });
  res.cookies.set(sessionCookie(token));
  return res;
}
