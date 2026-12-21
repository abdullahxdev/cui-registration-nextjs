import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { feedback, findCourse } from '@/server/db';
import { getSession } from '@/lib/session';
import { apiError, readJson, validationError } from '@/lib/http';
import { FeedbackInput } from '@/features/feedback/schema';
import { rateLimit } from '@/lib/rate-limit';

// Students leave feedback on a course.
export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return apiError(401, 'UNAUTHORIZED', 'Log in first');
  const rl = rateLimit(`feedback:${session.sub}`, 10, 60_000); // 10 per minute per student
  if (!rl.ok) {
    const res = apiError(429, 'TOO_MANY_REQUESTS', 'Too much feedback at once, try again shortly');
    res.headers.set('Retry-After', String(rl.retryAfterSec));
    return res;
  }

  const body = await readJson(req);
  if (body === undefined) return apiError(400, 'INVALID_JSON', 'Request body must be valid JSON');

  const parsed = FeedbackInput.safeParse(body);
  if (!parsed.success) return validationError(parsed.error);
  if (!findCourse(parsed.data.courseCode)) return apiError(404, 'NOT_FOUND', `Course '${parsed.data.courseCode}' not found`);

  // only validated fields are copied; server-owned fields are set here
  const entry = {
    ...parsed.data,
    id: randomUUID(),
    approved: false,
    studentEmail: session.email,
    createdAt: new Date().toISOString(),
  };
  feedback.push(entry);
  return NextResponse.json({ data: entry }, { status: 201 });
}
