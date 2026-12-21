# Lab 11 Graded Tasks: CUI Registration (web)

**Muhammad Abdullah, FA23-BCS-109**
CSC337 Advanced Web Technologies, Mr. Muhammad Rashid Mukhtar

Next.js 15 (App Router), Tailwind v4, shadcn/ui, react-hook-form + zod, next-themes. Data comes from the CRS API stub in `../crs-api`.

## Run it

```bash
# 1. API (port 3000)
cd crs-api
npm install
npm start

# 2. Web app (port 3001)
cd crs-web
cp .env.example .env.local        # API_URL=http://localhost:3000
npm install
npm run build
npm start -- -p 3001
```

Open http://localhost:3001 (it redirects to `/courses`).

## What each task covers

### Task 1: Course catalogue

| Requirement | Where |
|---|---|
| Table inside the app shell | `features/courses/CourseTable.tsx`, `components/shell/AppShell.tsx` |
| Department filter in the URL | `features/courses/CourseFilters.tsx` (`router.replace` with `?department=`) |
| Loading state | `app/(app)/courses/loading.tsx` and a keyed `<Suspense>` with `CourseTableSkeleton` |
| Empty state | `features/courses/EmptyState.tsx` |
| Error state with retry | `features/courses/CourseLoadError.tsx`, fallback `app/(app)/courses/error.tsx` |
| Badge with seats left | `features/courses/SeatsBadge.tsx` (green, amber at 5 or fewer, red when full) |

To see the error state: stop the API and open a filter you have not opened yet, e.g. `/courses?department=SE&q=design`. Start the API again and press **Try again**.

### Task 2: Student profile form

| Requirement | Where |
|---|---|
| Fields: name, email, semester | `features/profile/ProfileForm.tsx` |
| zod schema (client and server) | `features/profile/schema.ts` |
| Field-level errors | `aria-invalid`, `aria-describedby`, message under each field |
| Server error mapping | `features/profile/errorMap.ts` + `actions.ts` |
| Lighthouse accessibility ≥ 90 | 100 on both pages, both themes (`../reports/`) |

Server errors you can trigger:

- Email `taken@example.com` → "already used" on the email field
- Semester lower than the saved one (7) → error on the semester field
- Name `crash test` → general error at the top of the form

### Task 3: Dark mode

- Toggle in the top bar, follows the system setting by default.
- Contrast results for both themes: `docs/CONTRAST.md`
- State table: `docs/STATE_TABLE.md`

## Folder structure

```
src/
  app/(app)/courses/     page, loading, error
  app/(app)/profile/     page
  components/ui/         shadcn components
  components/shell/      AppShell, ThemeToggle
  features/courses/      everything for the catalogue
  features/profile/      everything for the profile form
  lib/                   api client, cn()
```

Features only import from `components/` and `lib/`. `courses` and `profile` never import from each other.

## Viva answers

**Why is the filter in the URL and not in useState?**
The filter decides which data the server fetches, so the server needs to see it. In the URL it survives a reload, works with back and forward, and the link can be shared. In `useState` it would be lost on refresh and the page would have to fetch again on the client.

**Why is client validation not enough?**
Client validation is only for quick feedback. Anyone can skip it by calling the Server Action directly, since a Server Action is a public POST endpoint. The server parses the same zod schema again, and some rules (email already used) can only be checked on the server.

**Which component is the client boundary and why is it small?**
`CourseFilters` on the catalogue and `ProfileForm` on the profile page. They need hooks and event handlers. The shell is also a client component for the sidebar toggle, but it takes the page as `children`, so the pages inside it still render on the server. The table, badges and data fetching stay server components, so less JavaScript goes to the browser and the API URL never reaches the client.
