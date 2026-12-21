# State table: CUI Registration web app

Muhammad Abdullah, FA23-BCS-109

Each piece of state has one owner. If it can be rebuilt from somewhere else, it is not copied into another store.

| State | Category | Where it lives | Owner (file) | Why there |
|---|---|---|---|---|
| Course list | Server state | CRS API, read on the server with fetch (tag `courses`, revalidate 30 s) | `features/courses/api.ts` | The API is the source of truth. The browser never keeps its own copy. |
| Department filter | URL state | `?department=CS` | `features/courses/CourseFilters.tsx` writes, `app/(app)/courses/page.tsx` reads | Shareable, bookmarkable, survives reload and back/forward. |
| Search text | URL state (debounced 300 ms) | `?q=web` | `CourseFilters.tsx` | Same reasons as the filter. Debounce stops one request per keystroke. |
| Search box text while typing | UI state | `useState` inside `CourseFilters` | `CourseFilters.tsx` | Changes on every key. It only becomes URL state after the debounce. |
| Loading (first load) | Derived from server | `loading.tsx` | `app/(app)/courses/loading.tsx` | Shown by Next while the route streams. |
| Loading (filter change) | Derived from server | Suspense keyed by `department|q` + `useTransition` pending flag | `courses/page.tsx`, `CourseFilters.tsx` | Skeleton on new results, "Updating…" next to the filters. |
| Empty result | Derived from server | Result length is 0 | `features/courses/CourseResults.tsx` | Not stored. Computed from the response. |
| API error | Derived from server | `ApiError` caught in `CourseResults`, shown by `CourseLoadError` | `features/courses/CourseLoadError.tsx` | Retry calls `router.refresh()` for the same URL. Anything unexpected falls to `courses/error.tsx`. |
| Profile (saved) | Server state | In-memory store on the server | `features/profile/store.ts` | Read in the page, written only by the Server Action. |
| Profile form values | Form state | react-hook-form | `features/profile/ProfileForm.tsx` | Field values, dirty and touched flags stay inside the form. |
| Field errors (client) | Form state | zod resolver | `features/profile/schema.ts` | Same schema is used on the server. |
| Field errors (server) | Form state | `setError(field, { type: 'server' })` | `ProfileForm.tsx` + `features/profile/errorMap.ts` | `EMAIL_TAKEN` goes to email, `SEMESTER_BACKWARD` to semester, others to the form root. |
| Submitting | Form state | `formState.isSubmitting` | `ProfileForm.tsx` | Disables the button and stops double submits. |
| Theme (light/dark/system) | UI state, persisted | `localStorage.theme` + `class="dark"` on `<html>` | `components/shell/ThemeToggle.tsx` (next-themes) | Personal preference. Not worth a server round trip. |
| Sidebar collapsed / mobile sheet open | UI state | `useState` in the shell | `components/shell/AppShell.tsx` | Local and short-lived. Nobody needs to share it. |

## Rules I followed

1. Server data is fetched on the server and never copied into `useState`.
2. Anything a user might want to share or reload goes in the URL.
3. Form state stays in the form library. The server still validates again.
4. Only small pieces of UI state live in client components.
