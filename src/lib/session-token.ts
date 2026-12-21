// Token helpers that also run in middleware (no next/headers here).
import { SignJWT, jwtVerify } from 'jose';

export const SESSION_COOKIE = 'crs_session';
export const MAX_AGE_SEC = 2 * 60 * 60; // 2 hours

export type Role = 'student' | 'teacher' | 'admin';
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

/** Returns null for missing, expired or tampered tokens. */
export async function verifySessionToken(token: string | undefined): Promise<Session | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ['HS256'] });
    return { sub: String(payload.sub), email: String(payload.email), role: payload.role as Role };
  } catch {
    return null;
  }
}
