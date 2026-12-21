import { z } from 'zod';

// One schema for both sides: the form validates with it, and the Server Action
// validates again, because client validation can be skipped.
export const profileSchema = z.object({
  name: z.string().trim()
    .min(2, 'Name must be at least 2 characters')
    .max(60, 'Name must be at most 60 characters')
    .regex(/^[\p{L} .'-]+$/u, 'Use letters, spaces, dots, hyphens or apostrophes only'),
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email address, e.g. ali@example.com'),
  semester: z.number({ error: 'Semester must be a number from 1 to 8' })
    .int('Semester must be a whole number')
    .min(1, 'Semester 1–8')
    .max(8, 'Semester 1–8'),
});

export type ProfileInput = z.infer<typeof profileSchema>;
export type ProfileField = keyof ProfileInput;

/** What the Server Action returns. Errors use the API's code style. */
export type ProfileResult =
  | { ok: true; profile: ProfileInput }
  | { ok: false; code: string; message: string; fieldErrors?: Partial<Record<ProfileField, string>> };
