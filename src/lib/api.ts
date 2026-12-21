import 'server-only';

/** Error carrying the CRS API error envelope: { error: { status, code, message } }. */
export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

type FetchInit = RequestInit & { next?: { revalidate?: number | false; tags?: string[] } };

/** Server-side GET against the CRS API. API_URL is server-only (no NEXT_PUBLIC_ prefix). */
export async function apiGet<T>(path: string, init?: FetchInit): Promise<T> {
  const base = process.env.API_URL ?? 'http://localhost:3000';
  let res: Response;
  try {
    res = await fetch(`${base}${path}`, init);
  } catch {
    throw new ApiError(503, 'API_UNREACHABLE', 'The course service is not reachable right now.');
  }
  if (!res.ok) {
    const body = await res.json().catch(() => null) as { error?: { code?: string; message?: string } } | null;
    throw new ApiError(res.status, body?.error?.code ?? 'API_ERROR', body?.error?.message ?? `API responded ${res.status}`);
  }
  return res.json() as Promise<T>;
}
