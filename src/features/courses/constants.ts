// Shared by server and client code of the courses feature (no server-only imports here).
export const DEPARTMENTS = ['CS', 'SE', 'AI', 'DS'] as const;
export type Department = (typeof DEPARTMENTS)[number];

export const DEPARTMENT_NAMES: Record<Department, string> = {
  CS: 'Computer Science',
  SE: 'Software Engineering',
  AI: 'Artificial Intelligence',
  DS: 'Data Science',
};

export const isDepartment = (v: unknown): v is Department =>
  typeof v === 'string' && (DEPARTMENTS as readonly string[]).includes(v);
