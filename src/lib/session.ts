import 'server-only';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import type { Role } from '@/server/db';

export const SESSION_COOKIE = 'crs_session';
const MAX_AGE_SEC = 2 * 60 * 60; // 2 hours

export type Session = { sub: string; email: string; role: Role };

const key = () => new TextEncoder().encode(process.env.SESSION_SECRET ?? 'dev-only-secret-change-me-32-chars!!');

export async function createSessionToken(s: Session) {
  return new SignJWT({ email: s.email, role: s.role })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(s.sub)
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE_SEC}s`)
    .sign(key());
}

/** Verifies a token string. Returns null for missing, expired or tampered tokens. */
export async function verifySessionToken(token: string | undefined): Promise<Session | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ['HS256'] });
    return { sub: String(payload.sub), email: String(payload.email), role: payload.role as Role };
  } catch {
    return null;
  }
}

export async function getSession() {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}

// HttpOnly: page scripts cannot read it (an XSS bug cannot steal it).
// Secure: only sent over HTTPS in production. SameSite=Lax: not sent on cross-site POSTs.
export const sessionCookie = (token: string) => ({
  name: SESSION_COOKIE,
  value: token,
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge: MAX_AGE_SEC,
});
