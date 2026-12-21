import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { findCourse, notes } from '@/server/db';
import { getSession } from '@/lib/session';
import { DEPARTMENT_NAMES } from '@/features/courses/constants';
import SeatsBadge from '@/features/courses/SeatsBadge';
import { seatsLeft } from '@/features/courses/api';
import FeedbackForm from '@/features/feedback/FeedbackForm';
import SeatAlertButton from '@/features/courses/SeatAlertButton';
import NoteForm from '@/features/courses/NoteForm';
import { sanitizeNote } from '@/server/sanitize';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }): Promise<Metadata> {
  const { code } = await params;
  return { title: findCourse(code)?.title ?? 'Course' };
}

export default async function CoursePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const course = findCourse(code);
  if (!course) notFound();
  const session = await getSession();
  const courseNotes = notes.get(code) ?? [];

  return (
    <div className="max-w-3xl space-y-6">
      <Link href="/courses" className="text-sm text-muted-foreground hover:underline">Back to catalogue</Link>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{course.code}: {course.title}</h1>
        <p className="text-muted-foreground">
          {DEPARTMENT_NAMES[course.department]} · {course.creditHours} credit hours · {course.instructor}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <SeatsBadge left={seatsLeft(course)} capacity={course.capacity} />
        <SeatAlertButton code={course.code} />
      </div>

      <section aria-labelledby="notes-h" className="space-y-2">
        <h2 id="notes-h" className="text-lg font-semibold">Teacher notes</h2>
        {courseNotes.length === 0 && <p className="text-sm text-muted-foreground">No notes yet.</p>}
        {courseNotes.map((html, i) => (
          // Notes keep simple formatting, so they are HTML, but only after the allow-list
          // sanitizer (again on the way out, in case older rows were stored unsanitized).
          <div key={i} className="note rounded-md border p-3 text-sm" dangerouslySetInnerHTML={{ __html: sanitizeNote(html) }} />
        ))}
        {session && session.role !== 'student' && <NoteForm code={course.code} />}
      </section>

      <section aria-labelledby="fb-h" className="space-y-2">
        <h2 id="fb-h" className="text-lg font-semibold">Course feedback</h2>
        {session ? <FeedbackForm code={course.code} /> : <p className="text-sm text-muted-foreground"><Link className="underline" href="/login">Log in</Link> to leave feedback.</p>}
      </section>
    </div>
  );
}
