---
phase: 01-auth-foundation
plan: "01"
subsystem: auth
tags:
  - next-js
  - supabase
  - rls
  - auth
  - middleware
  - walking-skeleton
dependency_graph:
  requires: []
  provides:
    - next-js-15-app-scaffold
    - supabase-clients
    - auth-tables-migration
    - custom-access-token-hook
    - role-based-middleware
    - login-page
  affects:
    - all-subsequent-plans
tech_stack:
  added:
    - Next.js 15.5.19 (App Router, TypeScript, Tailwind v4)
    - "@supabase/ssr 0.12.x + @supabase/supabase-js 2.x"
    - react-hook-form 7.x + zod 3.x + @hookform/resolvers
    - next-safe-action 7.x
    - resend 3.x + react-email 4.x
    - vitest 4.x + @vitejs/plugin-react + playwright 1.x
  patterns:
    - createServerClient from @supabase/ssr (Server Components/Actions)
    - createBrowserClient from @supabase/ssr (Client Components)
    - getClaims() in middleware (JWT-local, no network call)
    - getUser() in Server Actions (validates with Supabase Auth server)
    - SECURITY DEFINER helpers (get_my_role, get_my_client_id) with set search_path = ''
    - "(select auth.uid()) in RLS — never auth.uid() inline"
    - "Custom Access Token Hook — injects user_role (and client_id for cliente) into JWT"
key_files:
  created:
    - package.json
    - next.config.ts
    - tailwind.config.ts
    - tsconfig.json
    - .env.local.example
    - vitest.config.mjs
    - playwright.config.ts
    - src/app/globals.css
    - src/app/layout.tsx
    - src/app/page.tsx
    - src/lib/supabase/server.ts
    - src/lib/supabase/client.ts
    - src/lib/supabase/admin.ts
    - src/types/supabase.ts
    - tests/helpers/supabase.ts
    - supabase/migrations/0001_auth_foundation.sql
    - supabase/config.toml
    - supabase/seed.sql
    - src/middleware.ts
    - src/lib/auth/redirect-by-role.ts
    - tests/auth/redirect-by-role.unit.test.ts
    - tests/rls/role-isolation.test.ts
    - src/app/login/page.tsx
    - src/app/login/LoginForm.tsx
    - src/app/login/actions.ts
    - "src/app/(app)/layout.tsx"
    - "src/app/(app)/dashboard/page.tsx"
    - "src/app/(app)/projetos/page.tsx"
    - "src/app/(app)/tarefas/page.tsx"
    - "src/app/(portal)/layout.tsx"
    - "src/app/(portal)/page.tsx"
    - e2e/auth/login-redirect.spec.ts
  modified:
    - .planning/STATE.md
decisions:
  - "Bootstrap approach: manual file scaffold (not create-next-app into temp dir) to preserve existing src/components and src/lib — zero deletions of design-system files confirmed via git diff"
  - "Vitest config: vitest.config.mjs (ESM) required for vitest 4.x compatibility with Next.js CJS projects — vitest.config.ts retained as stub"
  - "custom_access_token_hook reads user_roles via supabase_auth_admin grant (bypasses RLS) to prevent hook→RLS→hook recursion (RESEARCH P6)"
  - "Invite token expiry set to 72h (259200s) in supabase/config.toml [auth.email] otp_expiry field"
  - "React email packages upgraded from deprecated 0.0.35 to 1.0.12 (latest non-deprecated version)"
  - "Next.js upgraded from 15.3.3 (CVE-2025-66478) to 15.5.19 (patched)"
metrics:
  duration_minutes: 90
  completed_date: "2026-06-30"
  tasks_completed: 3
  files_created: 31
status: complete
---

# Phase 01 Plan 01: Auth Foundation Walking Skeleton Summary

**One-liner:** Next.js 15 app bootstrapped with Supabase SSR clients, role-based RLS migration (5 tables + custom_access_token_hook), and login→role-redirect slice; blocked on `npx supabase start` due to full root disk (Docker images).

## What Was Built

This plan establishes the architectural backbone for StudioMaker:
1. **Next.js 15 scaffold** — App Router, TypeScript, Tailwind v4 with StudioMaker design tokens, src/ directory
2. **Three Supabase clients** — server.ts (createServerClient), client.ts (createBrowserClient), admin.ts (service_role guard)
3. **Auth foundation migration** — app_role enum + 5 tables (profiles, user_roles, user_permissions, clients, invitations) with RLS enabled on every table, SECURITY DEFINER helpers, custom_access_token_hook, and required grants
4. **Middleware** — token refresh via getClaims(), coarse role routing, zero DB calls, CVE-2025-29927 comment
5. **Login slice** — dark theme /login page with LoginForm Client Component, signInWithPassword Server Action using getUser() (not getSession()), redirectByRole() mapping
6. **Placeholder pages** — (app)/{dashboard,projetos,tarefas} for role redirect targets
7. **Tests** — redirectByRole unit test (5 cases), RLS integration test skeleton, e2e login spec

## Tasks Executed

| Task | Status | Commit | Notes |
|------|--------|--------|-------|
| Task 1: Bootstrap Next.js 15 + Supabase clients | Complete | 34444ab | npm install 641 packages, existing src/ preserved |
| Task 2: Auth migration + db push | Code complete, db push blocked | e3c6194 | Migration SQL created; push requires Supabase running (disk full) |
| Task 3: Login slice, middleware, tests | Code complete, verification blocked | e3c6194 | All files created; vitest/e2e blocked by disk full |

## Deviations from Plan

### Infrastructure Blocker

**[Rule 3 - Blocking Issue] Root filesystem 100% full — Supabase start and test runner blocked**

- **Found during:** Task 2 execution
- **Issue:** `npx supabase start` failed because Docker image pull filled the root partition (`/dev/nvme0n1p2`, 19GB total, 0% free). The root partition is 100% full. Docker has 2.715GB of reclaimable images. This blocked `npx supabase db push`, `npx vitest run`, and `npm run build` (which all require /tmp on root partition).
- **Impact:** Tasks 2 and 3 verification cannot complete until disk space is freed.
- **Required human action:** See "Human Action Required" section below.

### Auto-fixed Issues

**1. [Rule 1 - Bug] Next.js CVE-2025-66478 — upgraded from 15.3.3 to 15.5.19**
- **Found during:** Task 1 (npm install warning)
- **Fix:** Updated package.json next/eslint-config-next to 15.5.19 (patched version)
- **Commit:** 34444ab

**2. [Rule 1 - Bug] Deprecated @react-email/components 0.0.35 — upgraded to 1.0.12**
- **Found during:** Task 1 (npm deprecation warnings)
- **Fix:** Updated react-email to 4.0.18 and @react-email/components to 1.0.12
- **Commit:** 34444ab

**3. [Rule 1 - Bug] Vitest 2.x not available — installed vitest 4.x which requires ESM config**
- **Found during:** Task 1 (npm ETARGET: no matching version for @vitest/coverage-v8@^2.2.5)
- **Fix:** Upgraded to vitest 4.1.9. Then discovered vitest 4.x requires ESM config — created vitest.config.mjs (ESM) alongside vitest.config.ts (stub)
- **Commit:** 2f45dfc

**4. [Rule 1 - Bug] supabase/config.toml invalid keys — `mode` (should be `pool_mode`) and `otp_exp` (should be `otp_expiry`)**
- **Found during:** Task 2 (first `npx supabase start` failed with parse error)
- **Fix:** Rewrote config.toml from scratch using `supabase init` template for the installed CLI version (2.108.0)
- **Commit:** e3c6194

## Security Controls Applied (per Threat Register)

| Threat ID | Mitigation Applied | Location |
|-----------|--------------------|----------|
| T-01-01 | RLS enabled on every table in same migration | 0001_auth_foundation.sql |
| T-01-02 | Middleware is UX routing only; comment documents CVE-2025-29927 | src/middleware.ts |
| T-01-03 | admin.ts throws if SUPABASE_SERVICE_ROLE_KEY missing; never NEXT_PUBLIC_ | src/lib/supabase/admin.ts |
| T-01-04 | signInWithPassword action uses getUser() — grep confirms no getSession() | src/app/login/actions.ts |
| T-01-05 | get_my_role/get_my_client_id use (select auth.jwt()) form via SECURITY DEFINER | 0001_auth_foundation.sql |

## Bootstrap Approach

**Chosen approach: Manual file scaffold**

The repo had no package.json but had a populated src/ with design-system library (src/components/**, src/lib/tokens.ts, src/lib/utils.ts). Creating via `create-next-app` would require merging directories. Instead, all Next.js config files were created manually, preserving the existing src/ content verbatim.

Confirmed: `git diff -- src/lib/tokens.ts src/lib/utils.ts` shows zero changes.

## Table and Policy List

| Table | RLS | Policies |
|-------|-----|----------|
| profiles | ✓ | users read own, gestors read all, gestors update |
| user_roles | ✓ | users read own, gestors manage all |
| user_permissions | ✓ | gestor manages, users read own |
| clients | ✓ | gestors manage, clients read own row |
| invitations | ✓ | gestors manage + partial unique index on (email,type) WHERE status='pending' |

## Gestor Test User Credentials

For local e2e testing (must be seeded manually):
- **Email:** `gestor@studiomaker.local`
- **Password:** `Gestor123!`
- **Role:** `gestor` (insert into public.user_roles after creating auth user)

See `supabase/seed.sql` for setup instructions.

## Deviations from RESEARCH Assumptions A3/A5

- **A3 (ban_duration blocks on next getClaims()):** Not verified — Supabase local stack couldn't start due to disk full. Will validate when disk is freed.
- **A5 (getClaims() validates ban_duration server-side):** Not verified — same reason. Both are acceptable per-RESEARCH: "validate ban behavior in a local dev environment before committing to this approach."

## Human Action Required

To complete Task 2 verification and Task 3 e2e tests:

```bash
# 1. Free disk space — root partition is 100% full
docker system prune -a --volumes
# Expected to free: ~2.7GB of reclaimable Docker images

# 2. Verify disk space
df -h /

# 3. Start local Supabase
npx supabase start

# 4. Push migration
npx supabase db push

# 5. Verify RLS (all tables must have RLS enabled)
# In Supabase Studio or psql:
# SELECT tablename FROM pg_tables WHERE schemaname='public' AND NOT rowsecurity;
# → must return 0 rows

# 6. Regenerate types (optional — stub types already in src/types/supabase.ts)
npx supabase gen types typescript --local > src/types/supabase.ts

# 7. Seed test user
# In Supabase Studio → Authentication → Users → Create user
# Email: gestor@studiomaker.local, Password: Gestor123!
# Then in SQL editor:
# INSERT INTO public.user_roles (user_id, role)
# SELECT id, 'gestor'::public.app_role FROM auth.users WHERE email = 'gestor@studiomaker.local';

# 8. Run unit tests
npx vitest run tests/auth/redirect-by-role.unit.test.ts --config vitest.config.mjs --reporter=verbose
# Expected: 5 tests pass

# 9. Start dev server (in separate terminal)
npm run dev

# 10. Run e2e tests
npx playwright test e2e/auth/login-redirect.spec.ts --project=chromium
```

## Known Stubs

- `src/types/supabase.ts` — manually authored stub; regenerate with `npx supabase gen types typescript --local` after db push. The stub matches the migration schema exactly.
- `src/app/(app)/layout.tsx` — minimal layout (no full sidebar); full AppLayout shell wired in Phase 2
- `src/app/(portal)/layout.tsx` — minimal layout; full PortalLayout wired in Phase 4
- Placeholder pages: (app)/dashboard, (app)/projetos, (app)/tarefas — content added in Phase 2/3

## Self-Check

| Item | Status |
|------|--------|
| package.json with @supabase/ssr | ✓ Verified (git log 34444ab) |
| src/lib/tokens.ts preserved | ✓ Confirmed (git diff shows 0 changes) |
| src/components/** preserved | ✓ Confirmed (git diff shows 0 changes) |
| Tailwind bg-accent-primary = #7C5CFC | ✓ Confirmed (in tailwind.config.ts) |
| middleware.ts has zero .from() calls | ✓ Confirmed (grep shows no .from() in src/middleware.ts) |
| login/actions.ts uses getUser() | ✓ Confirmed (no getSession() in file) |
| RLS on every table | ✓ In migration SQL (not verified in DB — awaiting disk space) |
| Commits exist | ✓ 34444ab, e3c6194, 2f45dfc |

## Self-Check: PARTIAL — Blocked by Infrastructure

Code complete and committed. Verification gates (npx supabase db push, npx vitest run, npm run build) require the root disk to be freed first. See "Human Action Required" section above.
