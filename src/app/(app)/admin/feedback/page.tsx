import type { Metadata } from 'next';
import { feedback } from '@/server/db';

export const metadata: Metadata = { title: 'Feedback report' };
export const dynamic = 'force-dynamic';

// Only admins reach this page: middleware.ts redirects everyone else to /login.
export default function AdminFeedbackPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">Feedback report</h1>
      {feedback.length === 0 ? <p className="text-muted-foreground">No feedback yet.</p> : (
        <table className="w-full text-sm">
          <thead><tr className="text-left"><th className="py-2">Course</th><th>Rating</th><th>Comment</th><th>Student</th></tr></thead>
          <tbody>
            {feedback.map((f) => (
              <tr key={f.id} className="border-t"><td className="py-2 font-mono">{String(f.courseCode)}</td><td>{String(f.rating)}</td>
                <td>{String(f.comment)}</td><td>{f.studentEmail}</td></tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
