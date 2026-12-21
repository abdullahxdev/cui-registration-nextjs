import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { feedback } from '@/server/db';
import { getSession } from '@/lib/session';

// Students leave feedback on a course.
export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Log in first' } }, { status: 401 });

  const body = await req.json();
  const entry = {
    id: randomUUID(),
    approved: false,
    ...body,
    studentEmail: session.email,
    createdAt: new Date().toISOString(),
  };
  feedback.push(entry);
  return NextResponse.json({ data: entry }, { status: 201 });
}
