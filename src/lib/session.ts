import 'server-only';
import { cookies } from 'next/headers';
import { MAX_AGE_SEC, SESSION_COOKIE, verifySessionToken } from './session-token';

export { SESSION_COOKIE, createSessionToken, verifySessionToken } from './session-token';
export type { Session } from './session-token';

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
