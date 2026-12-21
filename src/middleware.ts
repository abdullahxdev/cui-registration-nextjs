import { NextResponse, type NextRequest } from 'next/server';
import { verifySessionToken, SESSION_COOKIE } from '@/lib/session-token';

const isDev = process.env.NODE_ENV !== 'production';

/**
 * Content-Security-Policy with a fresh nonce per request. Only scripts that carry the
 * nonce (Next.js adds it to its own tags) may run; inline event handlers such as
 * onerror="..." and injected <script> tags are refused by the browser.
 */
function contentSecurityPolicy(nonce: string) {
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(process.env.VERCEL ? ['upgrade-insecure-requests'] : []),
  ].join('; ');
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Admin pages: redirect anyone who is not an admin (first line of defence only).
  if (pathname.startsWith('/admin')) {
    const session = await verifySessionToken(req.cookies.get(SESSION_COOKIE)?.value);
    if (!session || session.role !== 'admin') {
      const url = new URL('/login', req.url);
      url.searchParams.set('next', pathname);
      return NextResponse.redirect(url);
    }
  }

  const nonce = btoa(crypto.randomUUID()); // Web APIs only: middleware runs on the Edge runtime
  const csp = contentSecurityPolicy(nonce);
  // Next.js reads the nonce from the request's CSP header and adds it to its scripts.
  const headers = new Headers(req.headers);
  headers.set('x-nonce', nonce);
  headers.set('content-security-policy', csp);

  const res = NextResponse.next({ request: { headers } });
  res.headers.set('content-security-policy', csp);
  return res;
}

export const config = {
  matcher: [
    // every page, but not API routes, static files or prefetches
    { source: '/((?!api|_next/static|_next/image|favicon.ico).*)',
      missing: [{ type: 'header', key: 'next-router-prefetch' }, { type: 'header', key: 'purpose', value: 'prefetch' }] },
  ],
};
