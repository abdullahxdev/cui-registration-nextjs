import 'server-only';
import { NextResponse } from 'next/server';
import type { ZodError } from 'zod';

/** One error shape for every Route Handler. No stack traces or internal messages. */
export function apiError(status: number, code: string, message: string, details: { field: string; message: string }[] = []) {
  return NextResponse.json({ error: { status, code, message, details } }, { status });
}

export const validationError = (err: ZodError) =>
  apiError(400, 'VALIDATION_FAILED', 'One or more fields are invalid',
    err.issues.map((i) => ({ field: i.path.join('.') || (i.code === 'unrecognized_keys' ? i.keys.join(', ') : 'body'), message: i.message })));

/** Parses the JSON body; returns undefined instead of throwing on malformed JSON. */
export async function readJson(req: Request): Promise<unknown> {
  try { return await req.json(); } catch { return undefined; }
}
