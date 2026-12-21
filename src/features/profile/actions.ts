'use server';
import { revalidatePath } from 'next/cache';
import { profileSchema, type ProfileField, type ProfileResult } from './schema';
import { saveProfile } from './store';

// Server Actions are public POST endpoints: never trust the input, validate it again here.
// (From Lab 12 this action also checks the signed-in user.)
export async function updateProfile(input: unknown): Promise<ProfileResult> {
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Partial<Record<ProfileField, string>> = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0] as ProfileField;
      fieldErrors[field] ??= issue.message;
    }
    return { ok: false, code: 'VALIDATION_FAILED', message: 'Some fields are invalid', fieldErrors };
  }

  const { error } = await saveProfile(parsed.data);
  if (error) return { ok: false, code: error.code, message: error.message };

  revalidatePath('/profile');
  return { ok: true, profile: parsed.data };
}
