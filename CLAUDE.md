# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

**StudioMaker** is a single-tenant internal web platform for a content production agency (produtora) that creates video and photo content for social media clients. It replaces WhatsApp/spreadsheet workflows with a unified system covering CRM, project management, production assets, client approval portal, editorial calendar, financial tracking, and metrics reporting.

Four user roles: **Gestor** (manager, full access), **Produtor** (producer, project ops), **Criativo** (creative team, tasks/uploads), **Cliente** (external client portal only).

The project is currently in planning phase — no source code yet. Planning documents are in `.planning/`. The GSD workflow manages phased execution; see `.planning/ROADMAP.md` for the 7-phase plan.

## Stack

- **Next.js 15** (App Router, Server Components, Server Actions) — no separate API layer
- **Supabase** — Postgres + Auth + Storage + Realtime in one platform
- **TypeScript 5.x**, **Tailwind CSS 4.x**, **shadcn/ui**
- **Design system**: `docs/StudioMaker Design System - Standalone.html` and `ui_kits/studiomaker/index.html` — all UI must follow StudioMaker tokens and components

## Development Commands

> The Next.js app has not been bootstrapped yet. Once created, commands will follow this pattern:

```bash
npm run dev          # start dev server
npm run build        # production build
npm run lint         # ESLint
npx supabase start   # local Supabase stack (Docker required)
npx supabase gen types typescript --local > src/types/supabase.ts  # regenerate DB types
npx supabase db push # apply pending migrations
```

## Architecture

### Route Structure

One Next.js app with two route groups:

```
app/
  (app)/          # internal team — Gestor, Produtor, Criativo
    layout.tsx    # full sidebar shell
    dashboard/
    clientes/
    projetos/
    producao/
    financeiro/
    metricas/
  (portal)/       # external client portal only
    layout.tsx    # branded minimal layout, no sidebar
    [token]/      # magic link / session-scoped
      projetos/
      aprovacoes/
      calendario/
```

Middleware (`middleware.ts`) reads the JWT role claim and redirects:
- Non-client roles away from `(portal)` routes
- Unauthenticated users to `/login`

### Auth & Roles

Roles live in Supabase `app_metadata` (not `user_metadata` — users can write their own `user_metadata`). A Custom Access Token Hook injects `user_role` into the JWT so middleware and RLS policies can read it without a DB roundtrip.

```typescript
// Never use getSession() for auth checks — it trusts the cookie
const { data: { user } } = await supabase.auth.getUser() // validates with server
const role = user?.app_metadata?.user_role
```

**Never gate access only in middleware** — CVE-2025-29927 allows header injection to bypass it. RLS policies are the authoritative security layer.

### RLS Pattern

Every policy must use `(select auth.uid())` not `auth.uid()` — the inline form re-evaluates per row and causes 11 s queries on large tables.

```sql
-- CORRECT
create policy "clients see own projects" on projects
  for select using (client_id = (select auth.uid()));

-- WRONG — 11s queries
create policy "clients see own projects" on projects
  for select using (client_id = auth.uid());
```

Portal-visible tables (projects, deliverables, approvals, posts) must have a denormalized `client_id` column for efficient RLS — do not JOIN through to find it.

### Large File Uploads (up to 5 GB)

Files **never pass through the Next.js server**. The flow is:

1. Server Action calls `supabase.storage.from(bucket).createSignedUploadUrl(path)`
2. Browser uploads directly to Supabase Storage TUS endpoint using **Uppy 4.x + @uppy/tus**
3. Chunk size **must be exactly `6 * 1024 * 1024` bytes** — Supabase Storage TUS rejects other sizes silently

```typescript
// Server Action
const { data } = await supabase.storage.from('raw-assets').createSignedUploadUrl(path)
// Client: pass signedUrl to Uppy tus plugin, chunkSize: 6 * 1024 * 1024
```

All storage buckets must be **private** (Supabase defaults to public). Serve files via signed URLs with appropriate expiry.

### PDF Generation

Use **@react-pdf/renderer 4.x** — it runs in Node.js without Chromium. Add to `next.config.ts`:

```typescript
serverExternalPackages: ['@react-pdf/renderer']
```

Generate in a Route Handler (`app/api/pdf/route.ts`) via `renderToBuffer()`. Do **not** use Puppeteer or Playwright — the Chromium binary (~100 MB) exceeds Vercel's 50 MB function size limit.

### Approval Workflow State Machine

Approval status must be a Postgres `enum` type, not boolean flags:

```sql
create type approval_status as enum (
  'draft', 'pending_review', 'approved', 'changes_requested', 'superseded'
);
```

Pair with an append-only `approval_events` audit table (no UPDATE/DELETE policies) to track the full review history per deliverable version.

### Realtime Notifications

Subscribe to the `notifications` table via Supabase Realtime. Always call `supabase.removeChannel(channel)` in the `useEffect` cleanup — uncleaned channels silently exhaust the 500-connection Pro plan limit.

### Key Libraries

| Purpose | Library | Notes |
|---------|---------|-------|
| Kanban drag-drop | @dnd-kit/core 6.x | react-beautiful-dnd is deprecated (no React 19) |
| Editorial calendar | @fullcalendar/react 6.x | Requires `'use client'` wrapper |
| Video player | react-player 2.x | Dynamic import with `ssr: false` |
| Rich text | Tiptap 2.x | Client Component only |
| Forms | react-hook-form 7.x + zod 3.x | Shared schemas between client and Server Actions |
| Email | Resend 3.x + react-email 3.x | |
| Client state | Zustand 5.x | For UI state only; use Server Components for data |

## Design Assets

- `docs/StudioMaker Design System - Standalone.html` — full design system with tokens, components, and screen mockups
- `ui_kits/studiomaker/index.html` — UI kit reference

Tailwind config must map StudioMaker design tokens. shadcn/ui components should be themed to match StudioMaker before feature development begins.

## Planning Documents

- `.planning/ROADMAP.md` — 7-phase plan with requirements per phase
- `.planning/REQUIREMENTS.md` — 46 REQ-IDs mapped from the PRD
- `.planning/PROJECT.md` — project context, constraints, key decisions
- `.planning/research/` — stack, features, architecture, and pitfalls research
- `docs/PRD_Produtora.md` — original PRD with all 46 user stories and acceptance criteria

Use `/gsd-plan-phase <n>` to plan a phase before coding it.
