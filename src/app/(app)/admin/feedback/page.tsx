import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AuthError, getFeedbackReport } from '@/server/dal';

export const metadata: Metadata = { title: 'Feedback report' };
export const dynamic = 'force-dynamic';

// middleware.ts redirects non-admins first; the Data Access Layer checks again here.
export default async function AdminFeedbackPage() {
  let rows;
  try {
    rows = await getFeedbackReport();
  } catch (err) {
    if (err instanceof AuthError) redirect('/login?next=/admin/feedback');
    throw err;
  }
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">Feedback report</h1>
      {rows.length === 0 ? <p className="text-muted-foreground">No feedback yet.</p> : (
        <table className="w-full text-sm">
          <thead><tr className="text-left"><th className="py-2">Course</th><th>Rating</th><th>Comment</th><th>Student</th></tr></thead>
          <tbody>
            {rows.map((f) => (
              <tr key={f.id} className="border-t"><td className="py-2 font-mono">{f.courseCode}</td><td>{f.rating}</td>
                <td>{f.comment}</td><td>{f.studentEmail}</td></tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
