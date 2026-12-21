import 'server-only';

// Fixed-window rate limiter kept in memory. Good enough for one server and for this demo.
// On Vercel each serverless instance has its own memory, so production should keep the
// counters in a shared store (Upstash Redis / Vercel KV) with the same interface.
type Window = { count: number; resetAt: number };
const buckets = new Map<string, Window>();

export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  let w = buckets.get(key);
  if (!w || w.resetAt <= now) {
    w = { count: 0, resetAt: now + windowMs };
    buckets.set(key, w);
  }
  w.count += 1;
  const remaining = Math.max(0, limit - w.count);
  const retryAfterSec = Math.ceil((w.resetAt - now) / 1000);
  return { ok: w.count <= limit, limit, remaining, retryAfterSec };
}

/** Client IP as seen by the platform proxy (Vercel sets x-forwarded-for). */
export function clientIp(req: Request) {
  return req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'local';
}

export function rateLimitHeaders(r: ReturnType<typeof rateLimit>): Record<string, string> {
  return { 'RateLimit-Limit': String(r.limit), 'RateLimit-Remaining': String(r.remaining), 'RateLimit-Reset': String(r.retryAfterSec) };
}

/** Forget a key, for example after a successful login. */
export function resetRateLimit(key: string) {
  buckets.delete(key);
}
