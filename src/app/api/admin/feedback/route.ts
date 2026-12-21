import { NextResponse } from 'next/server';
import { feedback } from '@/server/db';

// Admin report of all feedback. Protected by middleware.ts (admin pages).
export async function GET() {
  return NextResponse.json({ data: feedback, count: feedback.length });
}
