import { NextResponse } from 'next/server';
import { authorize, getFeedbackReport } from '@/server/dal';

// Admin report of all feedback. Middleware does not run for /api routes, and even where it
// does it is not trusted alone: the handler checks the session and the role itself.
export async function GET() {
  const { error } = await authorize('admin');
  if (error) return error;
  const data = await getFeedbackReport();
  return NextResponse.json({ data, count: data.length });
}
