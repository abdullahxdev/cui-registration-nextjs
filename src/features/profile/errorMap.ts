import type { ProfileField } from './schema';

/** Server error codes that belong to one field; anything else is shown as a form-level error. */
export const SERVER_ERROR_FIELD: Record<string, ProfileField> = {
  EMAIL_TAKEN: 'email',
  SEMESTER_BACKWARD: 'semester',
};
