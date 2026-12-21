# CUI Registration (Next.js 15)

Course catalogue, course pages with teacher notes and feedback, login and an admin feedback report.
Built for CSC337 Advanced Web Technologies. The `a4-security` branch contains the Assignment 4 security fixes, one commit per mitigation.

## Run locally

```bash
cp .env.example .env.local    # fill in the values below
npm install
npm run build && npm start    # http://localhost:3000
```

| Variable | Purpose |
|---|---|
| `SESSION_SECRET` | signs the session cookie (at least 32 random characters) |
| `DEMO_PASSWORD` | password of the demo accounts |
| `PARTNER_API_KEY` | key of the seat-alert partner API (server only, never `NEXT_PUBLIC_`) |

Demo accounts: `student@cui.test`, `teacher@cui.test`, `admin@cui.test` with `DEMO_PASSWORD`.

## Deploy to Vercel

1. Push the repository to GitHub and import it in Vercel (framework preset: Next.js).
2. Add the three variables above in Project Settings > Environment Variables.
3. Deploy. Check the headers with DevTools (Network tab, the `/courses` document) or `curl -I https://<app>.vercel.app/courses`.

## Assignment 4 security changes

| Commit | Change |
|---|---|
| Security headers and a nonce-based CSP | `next.config.ts` headers, `poweredByHeader: false`, CSP with a per-request nonce in `src/middleware.ts` |
| Keep the partner API key on the server | removed `NEXT_PUBLIC_PARTNER_API_KEY`, new `/api/seat-alerts` Route Handler, `src/server/partner.ts` with `server-only` |
| Validate Route Handler input with zod | `src/features/feedback/schema.ts`, strict schemas, 400 responses, `src/lib/http.ts` |
| Authorize inside the Route Handler and the data layer | `src/server/dal.ts`, `/api/admin/feedback` returns 401/403 |
| Sanitize teacher notes | `src/server/sanitize.ts` (sanitize-html allow-list) |
| Rate limit login and feedback | `src/lib/rate-limit.ts`, 429 with `Retry-After` |
| Fix npm audit findings | `overrides` pins postcss 8.5.35 for next |

Note: the rate limiter and the data store are in memory, so on Vercel each serverless instance has its own copy. A production setup would use a shared store (MongoDB through the CRS API, Redis for the limiter).
