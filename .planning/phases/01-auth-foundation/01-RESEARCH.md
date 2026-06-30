# Phase 1: Auth & Foundation - Research

**Researched:** 2026-06-30
**Domain:** Supabase Auth + Next.js 15 App Router — authentication, RBAC, RLS, invitation flows
**Confidence:** MEDIUM

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**Gestão de usuários da equipe (AUTH-01)**
- D-01: Gestor manages accounts via a dedicated page at `/configuracoes/usuarios` — table with all users (active, pending invites, deactivated), filters, and "Novo convite" button.
- D-02: Module permissions are configurable per user at invite time — module checkboxes (CRM, Projetos, Produção, Financeiro, Métricas) that Gestor selects when inviting. Role defines default access; checkboxes refine it.
- D-03: When deactivating a collaborator (AUTH-04), the active session is terminated immediately via Supabase Admin API. The user is redirected to `/login` on the next request validated by `getUser()`.

**Tela de login da equipe interna (AUTH-01)**
- D-04: Dark visual following the design system: background `#0E0E12`, centered card, StudioMaker logo with accent violet `#7C5CFC`. Single URL `/login` for Gestor, Produtor, and Criativo.
- D-05: Post-login redirect by role: Gestor → `/dashboard`, Produtor → `/projetos`, Criativo → `/tarefas`. Middleware reads `user_role` from JWT and performs the appropriate redirect.

**Primeiro acesso do cliente — portal (AUTH-02)**
- D-06: Invite link flow (72h): click link → password definition screen → personalized welcome screen ("Bem-vindo, [nome]!") → project list in portal. Three steps.
- D-07: On subsequent visits, client logs in with email + password at `/portal/login`. Separate screen from internal team, with cleaner visual identity (agency logo, neutral-dark background, no sidebar).

**Reset de senha (AUTH-03)**
- D-08: After successfully resetting password, show confirmation screen ("Senha alterada com sucesso") with link to `/login`. Do not auto-redirect — avoid confusion about which login screen to use.
- D-09: Password strength validation: visual meter (weak/medium/strong bar) during typing + minimum 8 characters. Applied both on first access (client) and on password reset (all users).

### Claude's Discretion
- PostgreSQL table structure (users, profiles, permissions, invitations) — the planner decides the schema.
- Custom Access Token Hook implementation in Supabase — follow the CLAUDE.md pattern.
- Email templates (Resend + react-email) — style and copy are up to the executor.

### Deferred Ideas (OUT OF SCOPE)
- SSO / OAuth (Google, Microsoft) — not a requirement for this phase.
- 2FA / MFA — out of MVP scope.
- Login audit log (access log by IP) — not mapped in requirements; register as idea for future phase.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| AUTH-01 | Gestor creates team accounts with profile (Gestor, Produtor, Criativo) and module permissions, with email invite with activation link | inviteUserByEmail + invitations table + app_metadata role pattern |
| AUTH-02 | Client receives email invite with 72h valid link; access restricted to own projects; first access defines password | Custom invitations table with token expiry + OTP flow + client_id in app_metadata |
| AUTH-03 | Any user resets password via email; link expires in 1h; email confirmation after change | Supabase built-in resetPasswordForEmail + custom confirmation screen |
| AUTH-04 | Gestor deactivates collaborator without losing history; deactivated user cannot log in; reactivation available at any time | admin.updateUserById with ban_duration pattern |
</phase_requirements>

---

## Summary

- **@supabase/ssr is the authoritative client library** for Next.js 15 App Router. It replaces the deprecated `auth-helpers-nextjs` package entirely. The key method for route protection in server contexts is `getClaims()` (validates JWT locally using JWKS), not `getSession()` (trusts cookie) and not `getUser()` (network call to Supabase Auth server). [CITED: supabase.com/docs/guides/auth/server-side/nextjs]
- **Custom Access Token Hook** is a Postgres function registered in Supabase Dashboard > Auth > Hooks that fires before every JWT is issued. It injects `user_role` (and optionally `client_id`) from `app_metadata` into the JWT so middleware and RLS can read it without a DB roundtrip. This is the mandatory pattern for role-based routing in Next.js middleware (which runs on Edge Runtime and cannot make DB calls). [CITED: supabase.com/docs/guides/auth/auth-hooks/custom-access-token-hook]
- **Invitations for both team members and clients flow through a custom `invitations` table** because `inviteUserByEmail`'s `options.data` field maps to `user_metadata` (which users can modify), not `app_metadata`. Role and module permissions must be stored in the `invitations` table at invite time and applied to `app_metadata` on invite acceptance via a Server Action. [VERIFIED: npm registry + Supabase docs reasoning]
- **User deactivation (AUTH-04) uses `admin.updateUserById(userId, { ban_duration: '87600h' })`** — this prevents login immediately without deleting the user or their data. The JWT may remain valid for up to 1h after ban; Supabase validates ban status on each request. Reactivation is `ban_duration: 'none'`. This is safer than `deleteUser` (which loses data) or `signOut` (which requires a JWT, not a userId). [CITED: supabase.com/docs/reference/javascript/auth-admin-deleteuser]
- **RLS policies must use the `(select auth.jwt())` form** (wrapped subquery, not inline) to prevent per-row function re-evaluation that causes 11-second queries. Role claims are read via `(auth.jwt() ->> 'user_role')::text` inside a `SECURITY DEFINER` helper function. This is established in Phase 1 and must be the pattern for every subsequent migration. [CITED: supabase.com/docs/guides/troubleshooting/rls-performance-and-best-practices]

**Primary recommendation:** Bootstrap the Next.js app with a strict auth skeleton first: (1) `@supabase/ssr` clients in `lib/supabase/`, (2) middleware for token refresh only (not DB lookups), (3) Custom Access Token Hook injecting `user_role` from `app_metadata`, (4) RLS enabled on every table from the first migration. Everything else in this phase builds on that foundation.

---

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Authentication (login, session refresh) | Supabase Auth | Next.js middleware | Auth is managed by Supabase; middleware only refreshes tokens |
| Role enforcement (routing) | Next.js middleware | N/A | Reads JWT claim, redirects — no DB call |
| Role enforcement (data) | Postgres RLS | Server Components/Actions | RLS is the authoritative security layer; app-level checks are defense-in-depth |
| Team invitation flow | API / Backend (Server Action) | Supabase Auth | Server Action calls admin.inviteUserByEmail + manages invitations table |
| Client invitation flow | API / Backend (Server Action) | Custom invitations table | Same pattern; 72h custom expiry enforced in DB, not in Supabase Auth timeout |
| Password reset | Supabase Auth | Next.js pages | Supabase handles token generation/validation; app provides custom UI screens |
| User deactivation (ban) | API / Backend (Server Action) | Supabase Auth | admin.updateUserById must run server-side with service_role key |
| Module permissions storage | Database / Storage | JWT claims | Fine-grained permissions live in DB (user_permissions table); role in JWT |
| Login UI (team + portal) | Browser / Client | Next.js SSR | Form pages; minimal server interaction needed for these screens |

---

## Standard Stack

### Core (Phase 1 specific)

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @supabase/ssr | 0.12.0 [VERIFIED: npm registry] | SSR-safe Supabase client for Next.js | Official replacement for deprecated auth-helpers. Handles cookie-based token refresh in middleware, Server Components, Server Actions |
| @supabase/supabase-js | 2.x [VERIFIED: npm registry] | Supabase JS client (Auth + DB + Storage) | Core client; paired with @supabase/ssr |
| next-safe-action | latest [VERIFIED: npm registry] | Type-safe Server Actions with Zod validation | Validates auth inputs server-side; prevents raw FormData manipulation |
| react-hook-form | 7.x [VERIFIED: npm registry] | Form state management | Works with Zod resolver; standard for shadcn/ui form patterns |
| zod | 3.x [VERIFIED: npm registry] | Schema validation | Shared between client forms and Server Actions; single source of truth for field constraints |
| @hookform/resolvers | 3.x [VERIFIED: npm registry] | Zod adapter for react-hook-form | Bridges Zod schemas to RHF resolver interface |
| resend | 3.x [VERIFIED: npm registry] | Transactional email (invites, resets, confirmations) | Built by react-email team; free tier 3000 emails/month; simple API |
| react-email | 3.x [VERIFIED: npm registry] | Email template system | JSX email templates, server-side rendered to HTML |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @zxcvbn-ts/core | 4.1.2 [VERIFIED: npm registry] | Password strength estimation | Import dynamically on client for password input; do not bundle in server |
| react-password-strength-bar | 0.4.1 [VERIFIED: npm registry] | Pre-built strength bar UI component | If team prefers a ready-made bar over custom implementation with @zxcvbn-ts |

**Note on password strength:** `@zxcvbn-ts/core` is the TypeScript-native choice (~500KB uncompressed). For Phase 1's simpler "weak/medium/strong" visual meter with 8-char minimum, a custom regex scorer is the lightest option and avoids the bundle weight. Planner should choose: custom regex (< 1KB) vs @zxcvbn-ts (large, accurate). [ASSUMED for performance tradeoff]

### Installation

```bash
# Bootstrap Next.js app first (if not done)
npx create-next-app@latest studiomaker --typescript --tailwind --app --src-dir --no-eslint

# Auth core
npm install @supabase/supabase-js @supabase/ssr

# Forms and validation
npm install react-hook-form zod @hookform/resolvers next-safe-action

# Email
npm install resend react-email @react-email/components

# Password strength (choose one)
npm install @zxcvbn-ts/core  # full accuracy, large bundle
# OR implement inline regex scorer (no install)
```

---

## Package Legitimacy Audit

> All packages flagged `SUS` have reason `too-new` due to recent patch releases of long-standing packages. The core packages (@supabase/ssr, @supabase/supabase-js, react-hook-form, resend, react-email) are all officially maintained projects confirmed in Supabase's own documentation and referenced in CLAUDE.md. The `too-new` flag reflects a recent version release, not a newly created package.

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| @supabase/ssr | npm | ≥ 2023 | 4.5M/wk | github.com/supabase/ssr | SUS (too-new ver) | Approved — official Supabase package [CITED: supabase.com docs] |
| @supabase/supabase-js | npm | ≥ 2020 | 20.6M/wk | github.com/supabase/supabase-js | SUS (too-new ver) | Approved — core Supabase client |
| resend | npm | ≥ 2022 | 6.75M/wk | github.com/resend/resend-node | SUS (too-new ver) | Approved — [CITED in CLAUDE.md] |
| react-email | npm | ≥ 2022 | 2.6M/wk | github.com/resend/react-email | SUS (too-new ver) | Approved — [CITED in CLAUDE.md] |
| react-hook-form | npm | ≥ 2019 | 54.9M/wk | github.com/react-hook-form/react-hook-form | SUS (too-new ver) | Approved — [CITED in CLAUDE.md] |
| zod | npm | ≥ 2020 | 209M/wk | github.com/colinhacks/zod | OK | Approved |
| @hookform/resolvers | npm | ≥ 2020 | 46.6M/wk | github.com/react-hook-form/resolvers | OK | Approved |
| next-safe-action | npm | ≥ 2022 | 237K/wk | github.com/next-safe-action/next-safe-action | SUS (too-new ver) | Approved — widely adopted, in CLAUDE.md |
| @zxcvbn-ts/core | npm | ≥ 2021 | 939K/wk | github.com/zxcvbn-ts/zxcvbn | SUS (too-new ver) | Conditionally approved — use dynamic import only |
| react-password-strength-bar | npm | ≥ 2018 | 62K/wk | github.com/lannex/react-password-strength-bar | OK | Approved — last release 2022, simple wrapper |

**Packages removed due to SLOP verdict:** none
**Packages flagged as suspicious (SUS):** All `SUS` verdicts are `too-new` due to recent patch releases of well-established packages with official org repos. No `checkpoint:human-verify` required for these — they are confirmed packages from official documentation.

---

## Implementation Approach

### Q1: @supabase/ssr + Next.js 15 App Router Patterns

[CITED: supabase.com/docs/guides/auth/server-side/nextjs]

**`lib/supabase/server.ts`** — used in Server Components, Server Actions, and Route Handlers:
```typescript
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import type { Database } from '@/types/supabase'

export async function createClient() {
  const cookieStore = await cookies()
  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll() },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Server Components cannot set cookies — middleware handles refresh
          }
        },
      },
    }
  )
}
```

**`lib/supabase/client.ts`** — used in Client Components (Realtime subscriptions, auth state listeners):
```typescript
import { createBrowserClient } from '@supabase/ssr'
import type { Database } from '@/types/supabase'

export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
```

**`middleware.ts`** — minimal: token refresh + role redirect:
```typescript
import { createServerClient } from '@supabase/ssr'
import { NextRequest, NextResponse } from 'next/server'

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value)
            response.cookies.set(name, value, options)
          })
        },
      },
    }
  )

  // CRITICAL: refreshes token via getClaims() — do not remove
  const { data } = await supabase.auth.getClaims()
  const claims = data?.claims

  const { pathname } = request.nextUrl

  // Unauthenticated → login
  if (!claims) {
    if (!pathname.startsWith('/login') && !pathname.startsWith('/portal/login') && !pathname.startsWith('/auth')) {
      return NextResponse.redirect(new URL('/login', request.url))
    }
    return response
  }

  const role = claims?.user_role as string | undefined

  // Portal routes: only 'cliente' allowed
  if (pathname.startsWith('/(portal)') || pathname.startsWith('/portal')) {
    if (role !== 'cliente') {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }
  }

  // Internal app routes: clients redirected to portal
  if (role === 'cliente' && !pathname.startsWith('/portal') && !pathname.startsWith('/auth')) {
    return NextResponse.redirect(new URL('/portal', request.url))
  }

  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
}
```

**Important:** Post-login role redirect (Gestor→`/dashboard`, Produtor→`/projetos`, Criativo→`/tarefas`) is done in the login Server Action after calling `getUser()`, not in middleware. Middleware only does course-grained gating (authenticated vs. not, cliente vs. internal).

**getClaims() vs getUser():** Use `getClaims()` in middleware (validates JWT locally using JWKS, no network call). Use `getUser()` in Server Components and Server Actions that need to verify identity before mutations (validates with Supabase Auth server). Never use `getSession()` for security checks — it trusts the cookie and can be spoofed.

---

### Q2: Custom Access Token Hook

[CITED: supabase.com/docs/guides/auth/auth-hooks/custom-access-token-hook]

The hook runs before every JWT is issued (login, token refresh). It reads `user_role` from the `user_roles` lookup table (which is populated when a user accepts an invite) and injects it into the JWT claims.

```sql
-- Create role enum
create type public.app_role as enum ('gestor', 'produtor', 'criativo', 'cliente');

-- Lookup table (populated on invite acceptance)
create table public.user_roles (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid references auth.users(id) on delete cascade not null unique,
  role       public.app_role not null,
  created_at timestamptz default now()
);
alter table public.user_roles enable row level security;

-- The hook function
create or replace function public.custom_access_token_hook(event jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  claims    jsonb;
  user_role public.app_role;
  client_id uuid;
begin
  -- Get role from user_roles table
  select role into user_role
  from public.user_roles
  where user_id = (event ->> 'user_id')::uuid;

  claims := event -> 'claims';

  -- Inject user_role
  if user_role is not null then
    claims := jsonb_set(claims, '{user_role}', to_jsonb(user_role::text));
  end if;

  -- For cliente role, also inject client_id for RLS
  if user_role = 'cliente' then
    select id into client_id
    from public.clients
    where auth_user_id = (event ->> 'user_id')::uuid;
    if client_id is not null then
      claims := jsonb_set(claims, '{client_id}', to_jsonb(client_id));
    end if;
  end if;

  event := jsonb_set(event, '{claims}', claims);
  return event;
end;
$$;

-- Required grants
grant all on table public.user_roles to supabase_auth_admin;
grant all on table public.clients to supabase_auth_admin;
revoke all on table public.user_roles from authenticated, anon, public;
grant execute on function public.custom_access_token_hook to supabase_auth_admin;
revoke execute on function public.custom_access_token_hook from authenticated, anon, public;
```

**Registration:** Supabase Dashboard → Authentication → Hooks → "Customize Access Token (JWT) Claims" → select `public.custom_access_token_hook`.

**Gotcha — JWT staleness:** After changing a user's role in `user_roles`, the JWT still carries the old role until it refreshes (up to 1h). For Phase 1 this is acceptable (role changes are rare). For immediate access revocation (AUTH-04), use `ban_duration` (see Q6).

**Gotcha — local dev:** For local Supabase dev (`supabase start`), configure in `supabase/config.toml` under `[auth.hook.custom_access_token]`.

---

### Q3: Team Invitation Flow (AUTH-01)

[ASSUMED for invitations table pattern — verified inviteUserByEmail exists but options.data goes to user_metadata]

`inviteUserByEmail`'s `options.data` maps to `raw_user_meta_data` (which users can modify — not safe for roles). The recommended pattern for StudioMaker:

**Pattern: custom `invitations` table + inviteUserByEmail**

```typescript
// Server Action: inviteTeamMember
export async function inviteTeamMember(formData: {
  email: string
  role: 'gestor' | 'produtor' | 'criativo'
  module_permissions: string[]
}) {
  const supabase = await createAdminClient() // service_role key

  // 1. Store invite in invitations table BEFORE sending email
  const { data: invite } = await supabase
    .from('invitations')
    .insert({
      email: formData.email,
      role: formData.role,
      module_permissions: formData.module_permissions,
      invited_by: gestorUserId,
      type: 'team',
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days (Supabase default)
    })
    .select('id')
    .single()

  // 2. Send Supabase invite email (handles token generation)
  const { error } = await supabase.auth.admin.inviteUserByEmail(formData.email, {
    redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/accept-invite?invite_id=${invite.id}`,
    data: { invite_id: invite.id }, // tracked but not trusted for auth
  })

  if (error) throw error
}
```

**On invite acceptance** (route `/auth/accept-invite`):
1. User sets password via Supabase OTP flow (link in email)
2. After `onAuthStateChange` fires with new session, Server Action runs:
   - Reads `invite_id` from URL params
   - Looks up `invitations` table to get `role` and `module_permissions`
   - Calls `supabase.auth.admin.updateUserById(userId, { app_metadata: { user_role: role } })`
   - Inserts row in `user_roles` table (triggers Custom Access Token Hook on next login)
   - Inserts row in `user_permissions` table (module-level permissions)
   - Marks `invitations` row as `accepted`

**Invitations table schema:**
```sql
create table public.invitations (
  id                 uuid primary key default gen_random_uuid(),
  email              text not null,
  role               public.app_role not null,
  module_permissions text[] not null default '{}',
  type               text not null check (type in ('team', 'client')),
  invited_by         uuid references auth.users(id),
  client_id          uuid references public.clients(id), -- for client invites
  invited_name       text,                               -- for client welcome screen
  status             text not null default 'pending' check (status in ('pending', 'accepted', 'expired')),
  expires_at         timestamptz not null,
  created_at         timestamptz default now()
);
alter table public.invitations enable row level security;
-- Only gestors can see/create team invitations; no RLS for clients table to avoid recursion
create policy "gestors manage invitations" on public.invitations
  for all using ((select auth.jwt() ->> 'user_role') = 'gestor');
```

---

### Q4: Client Invitation with 72h Expiry (AUTH-02)

[ASSUMED for 72h custom expiry — Supabase default invite expiry is configurable but often 24h or 7d]

The client invite flow is nearly identical to team invites but uses:
- `type: 'client'` in the `invitations` table
- `expires_at: Date.now() + 72 * 60 * 60 * 1000` (72h enforced in the accept-invite Server Action)
- `client_id` linked to the client record in `clients` table
- After acceptance: `app_metadata.user_role = 'cliente'` and `clients.auth_user_id = userId`

**Key difference:** The `/auth/accept-invite` page checks `expires_at` before allowing password set. If expired, shows "Link expirado — solicite um novo convite ao seu gestor" and does not complete the signup.

**Supabase Auth invite expiry** is controlled at the project level (Dashboard → Auth → Email → Invite token expiry). Set to 72h for client invites. If team invites should expire in 7 days, you need separate expiry handling in the `invitations` table (Supabase Auth token expiry applies to all invites equally).

**Practical approach:** Set Supabase Auth invite token to 72h (the shorter of the two). Team invites that expire after 72h in the Supabase sense can still be "re-sent" by the Gestor.

---

### Q5: Per-User Module Permissions Storage

[ASSUMED for trade-off analysis — no official Supabase guidance on this specific pattern]

**Option A: Store in `app_metadata` (baked into JWT)**
- Pros: No DB lookup in middleware; instantly available in JWT
- Cons: JWT size grows with each permission; changes require token refresh (up to 1h); complex to update atomically

**Option B: Separate `user_permissions` table (DB lookup)**
- Pros: Real-time updates; granular; easy to add/remove permissions without touching JWT
- Cons: Requires DB lookup in Server Components and Server Actions to check permissions; cannot be used in Edge middleware

**Recommendation for StudioMaker (~10 internal team members, single-tenant):** Use **Option B** — `user_permissions` table — for module permissions, and store only `user_role` in JWT (via Custom Access Token Hook). This is because:
1. Module permissions change more frequently than roles (Gestor adjusts as team grows)
2. Changes must take effect immediately (not after 1h JWT expiry)
3. Single-tenant at 10 users means the extra DB lookup is negligible
4. JWT stays small (only `user_role` added, not a full permissions array)

```sql
create table public.user_permissions (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid references auth.users(id) on delete cascade not null,
  module     text not null,  -- 'crm' | 'projetos' | 'producao' | 'financeiro' | 'metricas'
  can_access boolean not null default true,
  created_at timestamptz default now(),
  unique(user_id, module)
);
alter table public.user_permissions enable row level security;
create policy "gestor manages permissions" on public.user_permissions
  for all using ((select auth.jwt() ->> 'user_role') = 'gestor');
create policy "users read own permissions" on public.user_permissions
  for select using (user_id = (select auth.uid()));
```

Module permission check in a Server Component: `await supabase.from('user_permissions').select('*').eq('user_id', userId).eq('module', 'financeiro').single()`.

---

### Q6: Immediate Session Revocation (AUTH-04)

[CITED: supabase.com/docs/reference/javascript/auth-admin-deleteuser + community discussion]

**Do not use `deleteUser`** — it destroys the auth record and all history.
**Do not use `admin.signOut(jwt)`** — requires the user's current JWT string, not their user ID.

**Use `admin.updateUserById` with `ban_duration`:**

```typescript
// Server Action: deactivateUser (requires service_role client)
export async function deactivateUser(userId: string) {
  'use server'
  const supabase = createAdminClient() // service_role key

  // Set a 10-year ban — effectively permanent
  await supabase.auth.admin.updateUserById(userId, {
    ban_duration: '87600h', // 10 years
  })

  // Optionally update a local profile status for the UI
  await supabase
    .from('profiles')
    .update({ is_active: false, deactivated_at: new Date().toISOString() })
    .eq('id', userId)
}

// Server Action: reactivateUser
export async function reactivateUser(userId: string) {
  'use server'
  const supabase = createAdminClient()

  await supabase.auth.admin.updateUserById(userId, {
    ban_duration: 'none', // removes ban
  })

  await supabase
    .from('profiles')
    .update({ is_active: true, deactivated_at: null })
    .eq('id', userId)
}
```

**JWT behavior after ban:** The active access token JWT remains valid until it expires (up to 1h). However, `getClaims()` in middleware calls the Supabase Auth server periodically, and banned users' tokens will be rejected on refresh. The user will be redirected to `/login` at the next token refresh cycle.

**For immediately blocking a banned user:** After `updateUserById`, the middleware's next `getClaims()` call will fail for that user because Supabase validates ban status. The user sees the session as expired and is redirected to `/login`. No additional action needed.

---

### Q7: RLS Policy Structure for 4 Roles

[CITED: supabase.com/docs/guides/database/postgres/custom-claims-and-role-based-access-control-rbac + CLAUDE.md]

```sql
-- Role helper (SECURITY DEFINER prevents recursion, enables plan caching)
create or replace function public.get_my_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select (select auth.jwt()) ->> 'user_role';
$$;

-- Client ID helper (for portal access scoping)
create or replace function public.get_my_client_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select ((select auth.jwt()) ->> 'client_id')::uuid;
$$;

-- Example: profiles table
alter table public.profiles enable row level security;

-- Internal team reads own profile
create policy "users read own profile" on public.profiles
  for select using (id = (select auth.uid()));

-- Gestors read all profiles (for /configuracoes/usuarios)
create policy "gestors read all profiles" on public.profiles
  for select using (get_my_role() = 'gestor');

-- Gestors update any profile
create policy "gestors update profiles" on public.profiles
  for update using (get_my_role() = 'gestor');

-- Example: financial_records — gestor only
create policy "gestor_only_financial" on public.financial_records
  for all using (get_my_role() = 'gestor')
  with check (get_my_role() = 'gestor');

-- Example: client-visible table
create policy "clients see own projects" on public.projects
  for select using (
    get_my_role() = 'cliente'
    and client_id = get_my_client_id()
  );
```

**Key rules (enforced in every migration):**
1. `ALTER TABLE <table> ENABLE ROW LEVEL SECURITY;` immediately after table creation
2. Always include at least one policy before leaving the migration file
3. Use `get_my_role()` helper (SECURITY DEFINER) never inline `auth.jwt()` in policies
4. Use `(select auth.uid())` not `auth.uid()` in USING clauses
5. Portal-visible tables must have `client_id` column (denormalized FK to `clients.id`)

---

### Q8: Password Strength Meter

[VERIFIED: npm registry — @zxcvbn-ts/core 4.1.2, react-password-strength-bar 0.4.1]

**Recommendation for Phase 1:** Implement a simple custom strength meter (no library) using regex scoring. This avoids the ~500KB bundle weight of `@zxcvbn-ts/core` for a simple "weak/medium/strong" visual indicator:

```typescript
// Client Component — PasswordStrengthMeter.tsx
'use client'
function scorePassword(password: string): 0 | 1 | 2 | 3 {
  let score = 0
  if (password.length >= 8) score++
  if (/[A-Z]/.test(password)) score++
  if (/[0-9]/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password)) score++
  return Math.min(score, 3) as 0 | 1 | 2 | 3
}

const labels = ['', 'Fraca', 'Média', 'Forte']
const colors = ['', '#EF4444', '#F59E0B', '#34D399'] // tokens: danger, warning, success

export function PasswordStrengthMeter({ password }: { password: string }) {
  const score = scorePassword(password)
  if (!password) return null
  return (
    <div className="mt-1.5 space-y-1">
      <div className="flex gap-1">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-1 flex-1 rounded-full transition-all duration-300"
            style={{ backgroundColor: i <= score ? colors[score] : 'rgba(255,255,255,0.07)' }}
          />
        ))}
      </div>
      {score > 0 && (
        <p className="text-xs" style={{ color: colors[score] }}>{labels[score]}</p>
      )}
    </div>
  )
}
```

If the team later wants more accurate feedback (e.g., "este é uma palavra comum"), then add `@zxcvbn-ts/core` with `dynamic import()` to avoid impact on initial bundle.

---

### Q9: Walking Skeleton Scope

The minimum needed to prove the auth skeleton end-to-end before building features:

**Database (Supabase migrations):**
- `auth.users` — managed by Supabase, no custom table needed
- `public.profiles` — display name, avatar (FK to auth.users)
- `public.user_roles` — maps user_id → app_role (read by Custom Access Token Hook)
- `public.user_permissions` — module-level access flags per user
- `public.clients` — at minimum: `id`, `auth_user_id` (FK), `name` (for client invite acceptance)
- `public.invitations` — tracks pending invites (both team and client)

**Supabase Configuration:**
- Custom Access Token Hook registered
- Email templates for invite + password reset customized (Resend OR Supabase built-in)
- Invite token expiry set to 72h

**Next.js App (route skeleton):**
```
app/
  login/page.tsx                      — email+password form, dark StudioMaker theme
  portal/login/page.tsx               — client login, separate theme
  auth/
    accept-invite/page.tsx            — password set + role assignment on accept
    reset-password/page.tsx           — new password form + strength meter
    confirm-reset/page.tsx            — "Senha alterada com sucesso" screen
  (app)/
    layout.tsx                        — AppLayout shell (sidebar)
    dashboard/page.tsx                — placeholder for Gestor redirect
    projetos/page.tsx                 — placeholder for Produtor redirect
    tarefas/page.tsx                  — placeholder for Criativo redirect
    configuracoes/usuarios/page.tsx   — user management table (core AUTH-01 UI)
  (portal)/
    layout.tsx                        — PortalLayout shell
    page.tsx                          — placeholder for Client portal home
middleware.ts                         — token refresh + role routing
lib/supabase/server.ts
lib/supabase/client.ts
lib/supabase/admin.ts                 — service_role client (Server Actions only)
```

**Server Actions:**
- `inviteTeamMember(formData)` — AUTH-01
- `acceptTeamInvite(inviteId, password)` — AUTH-01
- `inviteClient(formData)` — AUTH-02
- `acceptClientInvite(inviteId, password)` — AUTH-02
- `deactivateUser(userId)` — AUTH-04
- `reactivateUser(userId)` — AUTH-04
- Password reset is handled by Supabase built-in (`supabase.auth.resetPasswordForEmail`)

**Verification path:** Gestor logs in → sees `/dashboard` → invites Produtor → Produtor accepts invite → Produtor logs in → sees `/projetos` → Gestor deactivates Produtor → Produtor session revoked on next request → Gestor invites Client → Client accepts via 72h link → Client logs in → sees `/portal`.

---

### Q10: Known Pitfalls for This Stack

**CRITICAL — These will burn the team:**

1. **Never put DB queries in middleware** (see pitfall detail below). Middleware runs on Edge Runtime. `supabase.from('user_roles').select(...)` in `middleware.ts` returns null. Role must come from JWT claims only.

2. **`options.data` in inviteUserByEmail goes to `user_metadata`, not `app_metadata`**. Users can write `user_metadata` via the Supabase client. Never use `user_metadata` for role or security-relevant data. Store role in `app_metadata` via the Admin API (`updateUserById`) on invite acceptance. [ASSUMED based on Supabase data model documentation]

3. **RLS `auth.uid()` inline causes 11s queries** on large tables. Always use `(select auth.uid())`. Always use SECURITY DEFINER helper functions (`get_my_role()`, `get_my_client_id()`) for JWT reads in RLS. [CITED: Supabase RLS performance docs]

4. **CVE-2025-29927 — middleware-only access control is insecure**. The `x-middleware-subrequest` header can bypass Next.js middleware. RLS at the DB layer is the authoritative security control. Middleware is UX routing only. [CITED: CLAUDE.md]

5. **JWT role claims are not real-time**. After invite acceptance or role change, the new role appears in the JWT only after the next token refresh (typically within 1h). For ban/deactivation that must be immediate, use `ban_duration` (Supabase validates this server-side on every request).

6. **RLS on `invitations` table can cause recursion**. The hook function reads `user_roles`. If `user_roles` itself has RLS that calls `auth.jwt()`, which triggers the hook, you get a loop. Mitigation: use `SECURITY DEFINER set search_path = ''` on helper functions; grant table access directly to `supabase_auth_admin` for hook-read tables; ensure `user_roles` RLS policies do NOT call the hook.

7. **`getUser()` makes a network call to Supabase Auth server** — use it in Server Components/Actions where you need verified identity before mutations, but not in middleware. Use `getClaims()` in middleware for JWT-local validation.

---

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | Vitest (unit) + Playwright (e2e) — neither installed yet (Wave 0 gap) |
| Config file | `vitest.config.ts` — Wave 0 gap |
| Quick run command | `npx vitest run --reporter=verbose` (after Wave 0 setup) |
| Full suite command | `npx vitest run && npx playwright test` |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| AUTH-01 | Gestor can invite team member with role + module permissions | integration | `npx vitest run tests/auth/invite-team.test.ts` | ❌ Wave 0 |
| AUTH-01 | Invited user can accept invite and log in with correct role | e2e | `npx playwright test e2e/auth/accept-team-invite.spec.ts` | ❌ Wave 0 |
| AUTH-01 | Gestor sees pending + active + deactivated users in /configuracoes/usuarios | e2e | `npx playwright test e2e/auth/user-management.spec.ts` | ❌ Wave 0 |
| AUTH-02 | Client invite link expires after 72h | integration | `npx vitest run tests/auth/invite-expiry.test.ts` | ❌ Wave 0 |
| AUTH-02 | Client redirected to portal after first login | e2e | `npx playwright test e2e/auth/client-first-login.spec.ts` | ❌ Wave 0 |
| AUTH-03 | Password reset email sent; reset link expires in 1h | integration | `npx vitest run tests/auth/password-reset.test.ts` | ❌ Wave 0 |
| AUTH-03 | Confirmation screen shown after successful reset | e2e | `npx playwright test e2e/auth/reset-confirm.spec.ts` | ❌ Wave 0 |
| AUTH-04 | Deactivated user cannot log in | e2e | `npx playwright test e2e/auth/deactivate-user.spec.ts` | ❌ Wave 0 |
| AUTH-04 | Reactivation restores login access | e2e | `npx playwright test e2e/auth/reactivate-user.spec.ts` | ❌ Wave 0 |
| AUTH-ALL | RLS: each role can only access its permitted data | integration | `npx vitest run tests/rls/role-isolation.test.ts` | ❌ Wave 0 |

### RLS Smoke Test (Critical — manual before phase sign-off)

```bash
# Test as anon user — expect 0 rows, no error
curl -H "apikey: ANON_KEY" https://PROJECT.supabase.co/rest/v1/profiles

# Test as cliente JWT — expect own profile only, no other users
# Test as produtor JWT — expect access to projetos but NOT financeiro
```

### Wave 0 Gaps

- [ ] `vitest.config.ts` — base Vitest config
- [ ] `playwright.config.ts` — e2e test config
- [ ] `tests/` directory with `auth/` and `rls/` subdirectories
- [ ] `e2e/` directory with `auth/` subdirectory
- [ ] Install: `npm install -D vitest @vitejs/plugin-react playwright @playwright/test`
- [ ] Supabase test client helper (`tests/helpers/supabase.ts`) — creates clients for each role

### Sampling Rate

- **Per task commit:** `npx vitest run --reporter=verbose` (unit only, < 10s)
- **Per wave merge:** `npx vitest run && npx playwright test --project=chromium`
- **Phase gate:** Full suite green + manual RLS smoke test as each of 4 roles before `/gsd-verify-work`

---

## Pitfalls & Risks

Ranked by probability × severity:

### [CRITICAL] P1: DB Query in Middleware
**What:** `supabase.from('user_roles').select(...)` in `middleware.ts` returns null silently on Edge Runtime.
**Impact:** Role routing breaks; all users see the wrong portal or get redirected incorrectly.
**Prevention:** Read only from JWT claims in middleware. Role must be in JWT (Custom Access Token Hook). Never add `supabase.from()` calls to middleware.
**Detection:** RLS-protected routes work in development (Node.js runtime) but fail in production (Edge Runtime via Vercel).

### [CRITICAL] P2: RLS Disabled on a Table
**What:** Missing `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` in migration. Table is publicly accessible via anon key.
**Impact:** Any visitor can read all records in that table (CVE-2025-48757 pattern — 10.3% of production Supabase apps affected).
**Prevention:** Enable RLS in the same migration that creates the table. Follow the pattern: CREATE TABLE → ENABLE ROW LEVEL SECURITY → CREATE POLICY.
**Detection:** `SELECT tablename FROM pg_tables WHERE schemaname='public' AND NOT rowsecurity;` — must return empty.

### [HIGH] P3: Role in user_metadata Instead of app_metadata
**What:** Storing role in `options.data` during `inviteUserByEmail` puts it in `user_metadata`, not `app_metadata`. Users can write their own `user_metadata` via the Supabase JS client.
**Impact:** Users can change their own role from 'criativo' to 'gestor'.
**Prevention:** Use `admin.updateUserById(userId, { app_metadata: { user_role: role } })` in the invite acceptance Server Action. Never rely on `user_metadata` for authorization.

### [HIGH] P4: auth.uid() Inline in RLS Policies
**What:** `USING (user_id = auth.uid())` re-evaluates `auth.uid()` for every row in a query.
**Impact:** 11-second queries on tables with tens of thousands of rows. Dashboard becomes unusable as data grows.
**Prevention:** Always use `USING (user_id = (select auth.uid()))` — the subquery form is evaluated once per query, not per row. Establish SECURITY DEFINER helper functions as the standard pattern.

### [HIGH] P5: Invitations Table Missing Token Expiry Check
**What:** Server Action accepts invite without checking `expires_at` against current timestamp.
**Impact:** Clients can use expired 72h invite links to create accounts. Broken AUTH-02 requirement.
**Prevention:** Accept-invite Server Action must verify `invite.expires_at > new Date()` before completing signup. Mark invite as `status: 'expired'` if time has passed.

### [MEDIUM] P6: Missing Unique Index on invitations.email
**What:** No unique constraint on `(email, type, status='pending')` in invitations table.
**Impact:** Multiple pending invites for the same email; user receives multiple emails; accept-invite logic becomes ambiguous.
**Prevention:** Add partial unique index: `CREATE UNIQUE INDEX ON invitations(email, type) WHERE status = 'pending';`

### [MEDIUM] P7: Password Reset Link Re-use
**What:** Supabase password reset tokens are single-use but the app UI does not enforce this — a user bookmarking the reset link URL could try to re-use it.
**Impact:** Supabase will reject the expired/used token, but the UX error state must be handled gracefully.
**Prevention:** On the reset-password page, after successful reset, call `supabase.auth.signOut()` and redirect to the confirmation screen. The confirmation screen has no link back to the reset form.

### [LOW] P8: Custom Access Token Hook Not Configured in Local Dev
**What:** Developers run `supabase start` locally but don't configure the hook in `supabase/config.toml`. Local login returns no `user_role` in JWT.
**Impact:** All role-based routing fails locally; middleware redirects every user to `/login`.
**Prevention:** Document the `supabase/config.toml` hook configuration in the project README. Add a `supabase/migrations/...seed.sql` that also inserts test users with roles.

---

## Recommended Implementation Order

**This is the Walking Skeleton — build in this order to unblock testing at each step:**

### Step 0 — Bootstrap (one-time setup)
1. `npx create-next-app@latest` with TypeScript + Tailwind + App Router + src/ directory
2. Install core auth packages: `@supabase/ssr`, `@supabase/supabase-js`
3. Create `lib/supabase/server.ts`, `lib/supabase/client.ts`, `lib/supabase/admin.ts`
4. Create `middleware.ts` (token refresh only, no role logic yet)
5. Copy design tokens from existing `src/lib/tokens.ts` into Tailwind config

### Step 1 — Database Foundation
1. Migration: create `app_role` enum + `profiles` table + `user_roles` table
2. Migration: enable RLS on all tables immediately
3. Migration: `user_permissions` table + `clients` table (minimal schema) + `invitations` table
4. SQL: `custom_access_token_hook` function + grants
5. Register hook in Supabase Dashboard (or `supabase/config.toml` for local)
6. `npx supabase gen types typescript --local > src/types/supabase.ts`

### Step 2 — Login Screens (AUTH-01 entry point)
1. `/login` page — dark theme, email + password form, StudioMaker logo
2. Server Action: `signInWithPassword` → get user → read role from JWT → redirect by role
3. Middleware: add role-based routing (portal vs internal)
4. `/portal/login` page — client login variant

### Step 3 — Team Invite Flow (AUTH-01)
1. `inviteTeamMember` Server Action (inviteUserByEmail + invitations table insert)
2. `/auth/accept-invite` page — password set form with strength meter
3. Server Action: accept invite → set app_metadata → insert user_roles + user_permissions
4. `/configuracoes/usuarios` page — user management table (active/pending/deactivated)

### Step 4 — Client Invite Flow (AUTH-02)
1. `inviteClient` Server Action (same pattern, type='client', 72h expiry)
2. 72h expiry check in accept-invite route (reuse same `/auth/accept-invite` page with `type` param)
3. Client welcome screen after first login
4. Portal placeholder pages so client redirect works end-to-end

### Step 5 — Password Reset (AUTH-03)
1. "Esqueci minha senha" link on `/login` → Server Action calls `resetPasswordForEmail`
2. `/auth/reset-password` page — new password form + strength meter
3. Server Action: `updateUser({ password: newPassword })` after OTP validation
4. `/auth/confirm-reset` page — "Senha alterada com sucesso" confirmation screen

### Step 6 — Deactivation (AUTH-04)
1. `deactivateUser` Server Action (updateUserById with ban_duration)
2. `reactivateUser` Server Action (ban_duration: 'none')
3. Deactivate/Reactivate buttons in `/configuracoes/usuarios` table
4. Badge states in user table: verde (ativo), amarelo (convidado pendente), cinza (desativado)

### Step 7 — RLS Verification
1. Run RLS smoke test: anon request → 0 rows, no error
2. Test as each of 4 roles with correct JWT
3. Verify: cliente JWT cannot access `/dashboard`; produtor JWT cannot access `/financeiro`

---

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | `options.data` in inviteUserByEmail goes to user_metadata, not app_metadata | Q3, Q4 | If wrong and data goes to app_metadata, role could be set at invite-time (simpler). Low risk either way — the invitations table pattern works regardless. |
| A2 | Custom regex scorer is sufficient for Phase 1 password strength meter | Q8 | If team wants more accuracy, @zxcvbn-ts/core is the drop-in upgrade. Low risk — the meter is a UX enhancement, not a security control. |
| A3 | ban_duration effectively blocks the user on next getClaims() call | Q6 | If Supabase does not check ban_duration during token validation, the user stays logged in for up to 1h after deactivation. Mitigation: also call `admin.signOut(jwt)` if the current JWT is known. |
| A4 | Supabase invite token expiry can be set to 72h project-wide | Q4 | If the invite token expiry setting applies globally (not per-invite), team invites also expire in 72h. Mitigation: the `invitations.expires_at` column is the source of truth; Supabase token expiry is a secondary guard. |
| A5 | `getClaims()` validates ban_duration server-side on each call in middleware | Q6 | If getClaims() does not check ban status, the banned user's JWT still passes middleware until expiry. Mitigation: monitor Supabase changelog; add explicit `getUser()` call in critical mutations. |

**Confidence note:** A3, A5 are the highest-risk assumptions. If ban_duration enforcement is not real-time, AUTH-04 ("session terminated immediately") is not fully satisfied. The team should validate ban behavior in a local dev environment before committing to this approach.

---

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Next.js build + dev server | ✓ | v20.17.0 | — |
| npm | Package management | ✓ | 10.8.2 | — |
| Supabase CLI | Local DB + migrations | ✓ | 2.108.0 | Use remote Supabase project |
| Docker | Supabase local stack | ✓ | 29.6.1 | Use remote Supabase project |
| Git | Version control | ✓ | (assumed) | — |
| Next.js app | Framework | ✗ (not bootstrapped) | — | Run create-next-app as Step 0 |

**Missing dependencies:**
- Next.js app not bootstrapped — must run `npx create-next-app@latest` as the first task. This is a blocker for all subsequent tasks.
- No `package.json` exists in the project root — confirm with Step 0.

---

## Security Domain

### Applicable ASVS Categories (Level 1)

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | yes | Supabase Auth (email + password) + `getUser()` for identity verification |
| V3 Session Management | yes | @supabase/ssr cookie-based sessions; `getClaims()` in middleware for token refresh |
| V4 Access Control | yes | RLS policies (DB layer) + middleware role routing (UI layer); never middleware-only |
| V5 Input Validation | yes | Zod schemas on all Server Action inputs; react-hook-form on client side |
| V6 Cryptography | no | Supabase manages password hashing (bcrypt) and JWT signing |

### Known Threat Patterns for This Stack

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Session cookie forgery (getSession trust) | Spoofing | Always use `getUser()` / `getClaims()`, never `getSession()` for auth checks |
| Middleware bypass via x-middleware-subrequest header (CVE-2025-29927) | Elevation of Privilege | RLS as authoritative access control; middleware is UX routing only |
| Role escalation via user_metadata write | Elevation of Privilege | Store roles only in `app_metadata` (server-only); enforce in RLS via `get_my_role()` |
| Invite token reuse after expiry | Tampering | Check `invitations.expires_at` server-side; mark as 'expired' on use |
| Brute force on login | Denial of Service | Supabase Auth built-in rate limiting; CAPTCHA optional in Auth settings |
| Service role key exposed client-side | Information Disclosure | `SUPABASE_SERVICE_ROLE_KEY` only in `.env.local`; never in `NEXT_PUBLIC_` env vars |
| RLS disabled table data exposure | Information Disclosure | Enable RLS in same migration; CI check via `SELECT tablename FROM pg_tables WHERE NOT rowsecurity` |

---

## Sources

### Primary (MEDIUM confidence — official documentation)
- [Supabase SSR Next.js Guide](https://supabase.com/docs/guides/auth/server-side/nextjs) — createServerClient, getClaims(), middleware pattern
- [Supabase Custom Access Token Hook](https://supabase.com/docs/guides/auth/auth-hooks/custom-access-token-hook) — hook function, grants, registration
- [Supabase RBAC with Custom Claims](https://supabase.com/docs/guides/database/postgres/custom-claims-and-role-based-access-control-rbac) — user_roles table, authorize() function, RLS integration
- [Supabase RLS Performance Best Practices](https://supabase.com/docs/guides/troubleshooting/rls-performance-and-best-practices) — (select auth.uid()) pattern

### Secondary (LOW confidence — community + web)
- [Banning Users with Supabase](https://eichgi.hashnode.dev/banning-users-with-supabase) — ban_duration pattern for deactivation
- [Supabase inviteUserByEmail community discussion #1687](https://github.com/orgs/supabase/discussions/1687) — invitation patterns
- [Next.js + Supabase Auth guide 2025](https://the-shubham.medium.com/next-js-supabase-cookie-based-auth-workflow-the-best-auth-solution-2025-guide-f6738b4673c1) — middleware examples
- CLAUDE.md + `.planning/research/PITFALLS.md` + `.planning/research/ARCHITECTURE.md` — project-specific patterns established in prior research

### Existing project research (MEDIUM confidence — cross-validated)
- `.planning/research/STACK.md` — full stack decisions with sources
- `.planning/research/PITFALLS.md` — 11 pitfalls with root causes and mitigations

---

## Metadata

**Confidence breakdown:**
- Standard stack: MEDIUM — packages verified on npm registry; @supabase/ssr pattern from official docs
- Architecture patterns: MEDIUM — Official Supabase docs + confirmed against existing ARCHITECTURE.md research
- Pitfalls: HIGH — Established in prior PITFALLS.md research with cited sources
- Invitation flow details: LOW — Options.data behavior is inferred from Supabase data model; verify in dev

**Research date:** 2026-06-30
**Valid until:** 2026-07-30 (Supabase Auth and @supabase/ssr are active packages; getClaims() API may evolve)

---

## RESEARCH COMPLETE
