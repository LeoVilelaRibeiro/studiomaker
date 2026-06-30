# Walking Skeleton — StudioMaker

**Phase:** 1
**Generated:** 2026-06-30

## Capability Proven End-to-End

A Gestor user can log in at `/login` with email + password, the app validates the
credentials against Supabase Auth, reads the `user_role` claim injected into the JWT by
the Custom Access Token Hook, and lands on `/dashboard` — proving framework + DB +
auth + role-based routing + RLS all work together on a single deployable Next.js app.

## Architectural Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Framework | Next.js 15 App Router, `--src-dir`, TypeScript, Tailwind v4 | Locked in CLAUDE.md. Server Components + Server Actions eliminate a separate API layer. The existing `src/components` design-system library drops straight into `src/`. |
| Data layer | Supabase Postgres via `@supabase/ssr` 0.12.x + `@supabase/supabase-js` 2.x | Locked in CLAUDE.md. Managed Postgres + Auth + RLS in one platform. Migrations under `supabase/migrations/`, applied with `npx supabase db push`. |
| Auth | Supabase Auth (email + password). Role in `app_metadata`, injected into JWT by a Custom Access Token Hook reading `public.user_roles`. | `app_metadata` is server-only (users cannot self-escalate). JWT-local role read keeps middleware off the DB (Edge Runtime). |
| Identity verification | `getClaims()` in `middleware.ts` (JWT-local, no network). `getUser()` in Server Components/Actions (server-validated). NEVER `getSession()` for auth. | Per CLAUDE.md + RESEARCH Q1. `getSession()` trusts the cookie and is spoofable. |
| Access control authority | Postgres RLS is the authoritative layer; middleware is UX routing only. | CVE-2025-29927 lets `x-middleware-subrequest` bypass middleware. RLS holds even if app-level checks fail. |
| Deployment target | Local full-stack run: `npx supabase start` + `npm run dev`. Vercel-ready (no Chromium, no >50MB functions). | Docker + Supabase CLI confirmed available (RESEARCH Environment Availability). |
| Directory layout | `src/app/` route groups `(app)/` (internal) and `(portal)/` (client). `src/lib/supabase/{server,client,admin}.ts`. Existing `src/components` + `src/lib/{tokens,utils}.ts` preserved. Migrations in `supabase/migrations/`. | Matches CLAUDE.md route structure. The design-system library already lives in `src/`. |

## Stack Touched in Phase 1

- [x] Project scaffold — Next.js 15, Tailwind v4, ESLint, Vitest + Playwright test runners
- [x] Routing — `/login`, `(app)/dashboard`, `(app)/projetos`, `(app)/tarefas`, `(portal)/`, `/auth/*`
- [x] Database — real read (`user_roles` via hook, `profiles` via RLS) AND real write (invite acceptance, ban toggle, invitations insert)
- [x] UI — interactive login form wired to `signInWithPassword` Server Action with role redirect
- [x] Deployment — `npx supabase start && npm run dev` runs the full stack locally; Vercel-compatible build

## Out of Scope (Deferred to Later Slices)

> Explicitly NOT in Phase 1. This list prevents later phases from re-litigating Phase 1 minimalism.

- SSO / OAuth (Google, Microsoft) — deferred per CONTEXT.md
- 2FA / MFA — out of MVP scope per CONTEXT.md
- Login audit log (access by IP) — future phase per CONTEXT.md
- Full CRM `clients` schema — Phase 2. Phase 1 creates only the minimal `clients` columns (`id`, `auth_user_id`, `name`, `client_id` plumbing) needed to prove client portal scoping.
- Real dashboard / projetos / tarefas / portal content — Phase 1 ships role-redirect placeholders only.
- `@zxcvbn-ts/core` accurate strength estimation — Phase 1 uses the lightweight custom regex meter (RESEARCH Q8); zxcvbn is a later drop-in upgrade.

## Subsequent Slice Plan

Each later phase adds one vertical slice on top of this skeleton without altering its
architectural decisions (route groups, RLS-first migrations, `app_metadata` roles,
`get_my_role()` / `get_my_client_id()` helpers, `(select auth.uid())` RLS form):

- Phase 2: Core internal shell + full CRM client management (extends the minimal `clients` table)
- Phase 3: Projects, Kanban, large-file production uploads
- Phase 4: Client portal approvals (the system's core value)
- Phase 5: Proposals, contracts, editorial calendar
- Phase 6: Financial module
- Phase 7: Metrics & branded reports
