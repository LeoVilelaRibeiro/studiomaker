-- ============================================================
-- StudioMaker — Phase 1: Auth Foundation Migration
-- 0001_auth_foundation.sql
--
-- Tables: profiles, user_roles, user_permissions, clients, invitations
-- Enum:   app_role
-- Functions: get_my_role(), get_my_client_id(), custom_access_token_hook()
-- RLS:    Enabled on every table with at least one policy per table.
--
-- Pattern: CREATE TABLE → ENABLE ROW LEVEL SECURITY → CREATE POLICY(IES)
-- This prevents T-01-01 (RLS disabled table data exposure — RESEARCH P2).
--
-- (select auth.uid()) form used throughout — prevents per-row re-evaluation
-- (11s query bug — RESEARCH P4, CLAUDE.md RLS Pattern).
-- ============================================================

-- ── 1. Enum ─────────────────────────────────────────────────────────────────

create type public.app_role as enum ('gestor', 'produtor', 'criativo', 'cliente');

-- ── 2. SECURITY DEFINER helpers ──────────────────────────────────────────────
-- Created before tables so policies can reference them.
-- SECURITY DEFINER + set search_path = '' prevents search-path injection.
-- (select auth.jwt()) form — evaluated once per query, not per row.

create or replace function public.get_my_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select (select auth.jwt()) ->> 'user_role';
$$;

create or replace function public.get_my_client_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select ((select auth.jwt()) ->> 'client_id')::uuid;
$$;

-- ── 3. public.profiles ──────────────────────────────────────────────────────

create table public.profiles (
  id              uuid        primary key references auth.users(id) on delete cascade,
  display_name    text,
  avatar_url      text,
  is_active       boolean     not null default true,
  deactivated_at  timestamptz,
  created_at      timestamptz default now()
);

alter table public.profiles enable row level security;

-- Users can read their own profile
create policy "users read own profile"
  on public.profiles for select
  using (id = (select auth.uid()));

-- Gestors can read all profiles (for /configuracoes/usuarios)
create policy "gestors read all profiles"
  on public.profiles for select
  using (public.get_my_role() = 'gestor');

-- Gestors can update any profile (deactivation, display name changes)
create policy "gestors update profiles"
  on public.profiles for update
  using (public.get_my_role() = 'gestor');

-- ── 4. public.user_roles ────────────────────────────────────────────────────
-- NOTE: The custom_access_token_hook reads this table via supabase_auth_admin
-- grant (not via RLS) to avoid recursion (RESEARCH P6 / pitfall 6).

create table public.user_roles (
  id          uuid          primary key default gen_random_uuid(),
  user_id     uuid          not null unique references auth.users(id) on delete cascade,
  role        public.app_role not null,
  created_at  timestamptz   default now()
);

alter table public.user_roles enable row level security;

-- Users can read their own role
create policy "users read own role"
  on public.user_roles for select
  using (user_id = (select auth.uid()));

-- Gestors can manage all roles
create policy "gestors manage roles"
  on public.user_roles for all
  using (public.get_my_role() = 'gestor');

-- ── 5. public.user_permissions ──────────────────────────────────────────────

create table public.user_permissions (
  id          uuid    primary key default gen_random_uuid(),
  user_id     uuid    not null references auth.users(id) on delete cascade,
  module      text    not null check (module in ('crm', 'projetos', 'producao', 'financeiro', 'metricas')),
  can_access  boolean not null default true,
  created_at  timestamptz default now(),
  unique(user_id, module)
);

alter table public.user_permissions enable row level security;

-- Gestor manages all permissions
create policy "gestor manages permissions"
  on public.user_permissions for all
  using (public.get_my_role() = 'gestor');

-- Users read their own permissions
create policy "users read own permissions"
  on public.user_permissions for select
  using (user_id = (select auth.uid()));

-- ── 6. public.clients ───────────────────────────────────────────────────────
-- Minimal Phase 1 schema — full CRM is Phase 2.
-- Denormalized client_id column is required by CLAUDE.md for efficient RLS
-- on all portal-visible tables.

create table public.clients (
  id            uuid    primary key default gen_random_uuid(),
  auth_user_id  uuid    references auth.users(id) on delete set null,
  name          text    not null,
  created_at    timestamptz default now()
);

alter table public.clients enable row level security;

-- Gestors can manage all clients
create policy "gestors manage clients"
  on public.clients for all
  using (public.get_my_role() = 'gestor');

-- Clients can read their own client row (for welcome screen + portal scoping)
create policy "clients read own client row"
  on public.clients for select
  using (
    public.get_my_role() = 'cliente'
    and id = public.get_my_client_id()
  );

-- ── 7. public.invitations ───────────────────────────────────────────────────

create table public.invitations (
  id                  uuid            primary key default gen_random_uuid(),
  email               text            not null,
  role                public.app_role not null,
  module_permissions  text[]          not null default '{}',
  type                text            not null check (type in ('team', 'client')),
  invited_by          uuid            references auth.users(id),
  client_id           uuid            references public.clients(id),
  invited_name        text,
  agency_name         text,
  status              text            not null default 'pending' check (status in ('pending', 'accepted', 'expired')),
  expires_at          timestamptz     not null,
  created_at          timestamptz     default now()
);

alter table public.invitations enable row level security;

-- Gestors manage all invitations
create policy "gestors manage invitations"
  on public.invitations for all
  using (public.get_my_role() = 'gestor');

-- Partial unique index: prevent duplicate pending invites for same email + type (RESEARCH P6)
create unique index invitations_pending_email_type
  on public.invitations(email, type)
  where status = 'pending';

-- ── 8. custom_access_token_hook ─────────────────────────────────────────────
-- Fires before every JWT is issued (login, token refresh).
-- Injects user_role from user_roles table into JWT claims.
-- For 'cliente' role, also injects client_id for portal RLS scoping.
--
-- Reads user_roles via supabase_auth_admin grant (bypasses RLS) — this is
-- intentional and prevents hook → RLS → hook recursion (RESEARCH Q2, P6).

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
  -- Read role from user_roles table (supabase_auth_admin has direct grant)
  select role into user_role
  from public.user_roles
  where user_id = (event ->> 'user_id')::uuid;

  claims := event -> 'claims';

  -- Inject user_role claim into JWT
  if user_role is not null then
    claims := jsonb_set(claims, '{user_role}', to_jsonb(user_role::text));
  end if;

  -- For cliente role, inject client_id so RLS policies can scope data without JOINs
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

-- ── 9. Grants ───────────────────────────────────────────────────────────────
-- supabase_auth_admin must read user_roles and clients in the hook function.
-- Revoke direct access from regular roles — RLS policies are the authorized path.

grant all on table public.user_roles to supabase_auth_admin;
grant all on table public.clients to supabase_auth_admin;
revoke all on table public.user_roles from authenticated, anon, public;
grant execute on function public.custom_access_token_hook to supabase_auth_admin;
revoke execute on function public.custom_access_token_hook from authenticated, anon, public;

-- ── 10. Seed: gestor test user for local development ─────────────────────────
-- A real Supabase auth.users row must be created first via the Studio or
-- Supabase CLI before this row can be inserted (FK constraint).
--
-- After `npx supabase start`, create a user via Studio or:
--   npx supabase auth create-user --email gestor@studiomaker.local --password gestor123! --role-claim gestor
-- Then insert their role:
--   INSERT INTO public.user_roles (user_id, role) VALUES ('<user-id>', 'gestor');
--
-- The seed is documented here (not executed inline) because the auth.users FK
-- requires a pre-existing auth user that varies per environment.
