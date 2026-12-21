import 'server-only';
import { scryptSync, timingSafeEqual } from 'node:crypto';

// In-memory data store for the demo deployment. On Vercel every serverless instance
// has its own copy, so writes are not shared between instances; a real deployment
// would use MongoDB through the CRS API.

export type Department = 'CS' | 'SE' | 'AI' | 'DS';
export type Course = {
  code: string; title: string; department: Department; creditHours: number;
  capacity: number; enrolled: number; instructor: string;
};
export type Role = 'student' | 'teacher' | 'admin';
export type User = { id: string; name: string; email: string; role: Role; passwordHash: string; regNo?: string };
export type Feedback = {
  id: string; courseCode: string; rating: unknown; comment: unknown;
  studentEmail: string; approved: boolean; createdAt: string; [key: string]: unknown;
};

export const courses: Course[] = [
  { code: 'CSC101', title: 'Programming Fundamentals', department: 'CS', creditHours: 3, capacity: 50, enrolled: 48, instructor: 'Dr. Ayesha Khan' },
  { code: 'CSC336', title: 'Web Technologies', department: 'CS', creditHours: 3, capacity: 40, enrolled: 40, instructor: 'Mr. Bilal Ahmed' },
  { code: 'CSC337', title: 'Advanced Web Technologies', department: 'CS', creditHours: 3, capacity: 40, enrolled: 31, instructor: 'Mr. Muhammad Rashid Mukhtar' },
  { code: 'SEN301', title: 'Software Design and Architecture', department: 'SE', creditHours: 3, capacity: 45, enrolled: 12, instructor: 'Dr. Sana Iqbal' },
  { code: 'AIC201', title: 'Machine Learning Fundamentals', department: 'AI', creditHours: 4, capacity: 35, enrolled: 33, instructor: 'Dr. Usman Tariq' },
  { code: 'DSC220', title: 'Data Visualization', department: 'DS', creditHours: 2, capacity: 30, enrolled: 5, instructor: 'TBA' },
];

// Teacher notes are short formatted announcements shown on the course page.
export const notes = new Map<string, string[]>([
  ['CSC337', ['<p><strong>Quiz 3</strong> is on Monday. Revise <em>Lectures 25 to 28</em>.</p>']],
]);

export const feedback: Feedback[] = [];

const hash = (password: string) => scryptSync(password, 'crs-demo-salt', 32).toString('hex');
const DEMO_PASSWORD = process.env.DEMO_PASSWORD ?? 'Password@123';

export const users: User[] = [
  { id: 'u1', name: 'Demo Admin', email: 'admin@cui.test', role: 'admin', passwordHash: hash(DEMO_PASSWORD) },
  { id: 'u2', name: 'Demo Teacher', email: 'teacher@cui.test', role: 'teacher', passwordHash: hash(DEMO_PASSWORD) },
  { id: 'u3', name: 'Demo Student', email: 'student@cui.test', role: 'student', passwordHash: hash(DEMO_PASSWORD), regNo: 'FA23-BCS-001' },
];

export function verifyPassword(user: User, password: string) {
  const a = Buffer.from(user.passwordHash, 'hex');
  const b = Buffer.from(hash(password), 'hex');
  return a.length === b.length && timingSafeEqual(a, b);
}

export const findUserByEmail = (email: string) => users.find((u) => u.email === email.toLowerCase());
export const findCourse = (code: string) => courses.find((c) => c.code === code);
