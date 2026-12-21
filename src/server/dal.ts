import 'server-only';
import { getSession, type Session } from '@/lib/session';
import { apiError } from '@/lib/http';
import { feedback, type Role } from './db';

// Data Access Layer: every read of protected data goes through here, and every function
// checks the caller itself. Middleware is only a fast first filter; if it is skipped
// (misconfigured matcher, CVE-2025-29927, a new route nobody added) this still holds.

export class AuthError extends Error {
  constructor(public status: 401 | 403) { super(status === 401 ? 'Not authenticated' : 'Not allowed'); }
}

export async function requireRole(...roles: Role[]): Promise<Session> {
  const session = await getSession();
  if (!session) throw new AuthError(401);
  if (!roles.includes(session.role)) throw new AuthError(403);
  return session;
}

/** For Route Handlers: turns an AuthError into the standard 401/403 response. */
export async function authorize(...roles: Role[]) {
  try {
    return { session: await requireRole(...roles), error: null };
  } catch (err) {
    if (!(err instanceof AuthError)) throw err;
    return { session: null, error: err.status === 401
      ? apiError(401, 'UNAUTHORIZED', 'Log in first')
      : apiError(403, 'FORBIDDEN', 'Admins only') };
  }
}

export type FeedbackRow = { id: string; courseCode: string; rating: number; comment: string; studentEmail: string; createdAt: string };

/** Admin report. Returns a DTO: only the fields the report shows. */
export async function getFeedbackReport(): Promise<FeedbackRow[]> {
  await requireRole('admin');
  return feedback.map((f) => ({
    id: f.id, courseCode: String(f.courseCode), rating: Number(f.rating),
    comment: String(f.comment), studentEmail: f.studentEmail, createdAt: f.createdAt,
  }));
}
