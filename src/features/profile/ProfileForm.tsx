'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { profileSchema, type ProfileField, type ProfileInput } from './schema';
import { updateProfile } from './actions';
import { SERVER_ERROR_FIELD } from './errorMap';

const FIELDS: { name: ProfileField; label: string; type: string; hint: string; autoComplete: string }[] = [
  { name: 'name', label: 'Full name', type: 'text', hint: 'As it appears on your student card', autoComplete: 'name' },
  { name: 'email', label: 'Email', type: 'email', hint: 'We send registration confirmations here', autoComplete: 'email' },
  { name: 'semester', label: 'Current semester', type: 'number', hint: 'A number from 1 to 8', autoComplete: 'off' },
];

export default function ProfileForm({ initial }: { initial: ProfileInput }) {
  const { register, handleSubmit, setError, reset,
    formState: { errors, isSubmitting, isDirty } } =
    useForm<ProfileInput>({ resolver: zodResolver(profileSchema), defaultValues: initial });

  const [saved, setSaved] = useState(false);

  const onSubmit = async (values: ProfileInput) => {
    setSaved(false);
    let result;
    try {
      result = await updateProfile(values);
    } catch {
      setError('root', { message: 'Could not reach the server. Check your connection and try again.' });
      return;
    }
    if (result.ok) { reset(result.profile); setSaved(true); return; } // saved values become the new defaults

    // Map server errors back onto the form: field errors next to the field, the rest at the top.
    if (result.fieldErrors) {
      for (const [field, message] of Object.entries(result.fieldErrors)) {
        setError(field as ProfileField, { type: 'server', message });
      }
    } else if (SERVER_ERROR_FIELD[result.code]) {
      setError(SERVER_ERROR_FIELD[result.code], { type: 'server', message: result.message }, { shouldFocus: true });
    } else {
      setError('root', { type: 'server', message: `${result.message} (${result.code})` });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="max-w-md space-y-5" aria-describedby="profile-help">
      <p id="profile-help" className="text-sm text-muted-foreground">All fields are required.</p>

      {errors.root && (
        <p role="alert" className="rounded-md border border-destructive/40 p-3 text-sm text-destructive dark:text-red-300">
          {errors.root.message}
        </p>
      )}

      {FIELDS.map(f => {
        const error = errors[f.name];
        const describedBy = `${f.name}-hint${error ? ` ${f.name}-err` : ''}`;
        return (
          <div key={f.name} className="space-y-1.5">
            <Label htmlFor={f.name}>{f.label}</Label>
            <Input id={f.name} type={f.type} autoComplete={f.autoComplete} aria-invalid={!!error} aria-describedby={describedBy}
              {...(f.type === 'number' ? { inputMode: 'numeric' as const, min: 1, max: 8 } : {})}
              {...register(f.name, f.name === 'semester' ? { valueAsNumber: true } : {})} />
            <p id={`${f.name}-hint`} className="text-xs text-muted-foreground">{f.hint}</p>
            {error && <p id={`${f.name}-err`} role="alert" className="text-sm text-destructive dark:text-red-300">{error.message}</p>}
          </div>
        );
      })}

      {saved && !isDirty && (
        <p role="status" className="rounded-md bg-success p-3 text-sm text-success-foreground">Profile saved.</p>
      )}
      <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saving…' : 'Save profile'}</Button>
    </form>
  );
}
