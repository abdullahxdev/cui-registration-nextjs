import { z } from 'zod';

// Shared by the form and the Route Handler. .strict() rejects unknown keys, so a client
// cannot set server-owned fields such as approved, id or studentEmail (mass assignment).
export const FeedbackInput = z.object({
  courseCode: z.string().regex(/^[A-Z]{3}[0-9]{3}$/, 'courseCode must look like CSC337'),
  rating: z.number({ error: 'rating must be a number' }).int('rating must be a whole number')
    .min(1, 'rating must be from 1 to 5').max(5, 'rating must be from 1 to 5'),
  comment: z.string({ error: 'comment must be text' }).trim().min(3, 'comment is too short').max(500, 'comment is too long'),
}).strict();

export type FeedbackInput = z.infer<typeof FeedbackInput>;

export const NoteInput = z.object({
  html: z.string().trim().min(1, 'note is empty').max(2000, 'note is too long'),
}).strict();
