import { NextResponse } from 'next/server';
import { findCourse, notes } from '@/server/db';
import { getSession } from '@/lib/session';
import { apiError, readJson, validationError } from '@/lib/http';
import { NoteInput } from '@/features/feedback/schema';
import { sanitizeNote } from '@/server/sanitize';

// Teachers post short formatted notes (announcements) that every student sees on the course page.
export async function POST(req: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const session = await getSession();
  if (!session) return apiError(401, 'UNAUTHORIZED', 'Log in first');
  if (session.role === 'student') return apiError(403, 'FORBIDDEN', 'Teachers only');
  if (!findCourse(code)) return apiError(404, 'NOT_FOUND', `Course '${code}' not found`);

  const parsed = NoteInput.safeParse(await readJson(req));
  if (!parsed.success) return validationError(parsed.error);

  const html = sanitizeNote(parsed.data.html); // clean on the way in
  notes.set(code, [...(notes.get(code) ?? []), html]);
  return NextResponse.json({ data: { code, html } }, { status: 201 });
}
