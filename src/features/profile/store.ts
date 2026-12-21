import 'server-only';
import type { ProfileInput } from './schema';

// Stand-in for the CRS API students resource (the real call arrives in Lab 12).
let profile: ProfileInput = { name: 'Muhammad Abdullah', email: 'abdullah@example.com', semester: 7 };
const emailsInUse = new Set(['taken@example.com', 'sara.khan@example.com']);

export const getProfile = async () => profile;

export async function saveProfile(next: ProfileInput): Promise<{ error?: { code: string; message: string } }> {
  await new Promise(r => setTimeout(r, 500)); // simulated network latency
  if (emailsInUse.has(next.email.toLowerCase())) {
    return { error: { code: 'EMAIL_TAKEN', message: 'This email is already used by another student' } };
  }
  if (next.semester < profile.semester) {
    return { error: { code: 'SEMESTER_BACKWARD', message: `Semester cannot go back below ${profile.semester}` } };
  }
  if (next.name.toLowerCase() === 'crash test') {
    return { error: { code: 'INTERNAL_ERROR', message: 'Something went wrong on the server' } };
  }
  profile = { ...next, email: next.email.toLowerCase() };
  return {};
}
