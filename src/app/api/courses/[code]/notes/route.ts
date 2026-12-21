import { NextResponse } from 'next/server';
import { findCourse, notes } from '@/server/db';
import { getSession } from '@/lib/session';

// Teachers post short formatted notes (announcements) that every student sees on the course page.
export async function POST(req: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const session = await getSession();
  if (!session) return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Log in first' } }, { status: 401 });
  if (session.role === 'student') return NextResponse.json({ error: { code: 'FORBIDDEN', message: 'Teachers only' } }, { status: 403 });
  if (!findCourse(code)) return NextResponse.json({ error: { code: 'NOT_FOUND', message: `Course '${code}' not found` } }, { status: 404 });

  const { html } = await req.json();
  notes.set(code, [...(notes.get(code) ?? []), html]);
  return NextResponse.json({ data: { code, html } }, { status: 201 });
}
