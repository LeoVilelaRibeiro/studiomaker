# Architecture Research

**Domain:** Content production management system (video/photo for social media)
**Researched:** 2026-06-28
**Confidence:** MEDIUM

## Standard Architecture

### System Overview

```
┌──────────────────────────────────────────────────────────────────────┐
│                        BROWSER / CLIENT                              │
│  ┌─────────────────────────┐    ┌──────────────────────────────────┐ │
│  │  Internal App           │    │  Client Portal                   │ │
│  │  (app)                  │    │  (portal)                        │ │
│  │  Gestor / Produtor /    │    │  Cliente — read-only + approve   │ │
│  │  Criativo               │    │  deliverables, view calendar,    │ │
│  │  Full sidebar nav       │    │  metrics, accept proposals       │ │
│  └────────────┬────────────┘    └────────────┬─────────────────────┘ │
└───────────────┼─────────────────────────────-┼──────────────────────┘
                │                               │
┌───────────────▼───────────────────────────────▼──────────────────────┐
│                     NEXT.JS APP ROUTER (Server)                      │
│  Server Components (reads)   │   Server Actions (writes/mutations)   │
│  *.loader.ts                 │   *.actions.ts → *.service.ts         │
│  Route segments fetch data   │   Thin orchestration + validation     │
│  before render               │   (Zod schemas) → Supabase queries    │
│                              │                                        │
│  Route Group (app)/          │   Route Group (portal)/               │
│  Full auth middleware        │   Invite-only auth middleware         │
└──────────────────────────────┴────────────────────────────────────────┘
                │                               │
┌───────────────▼───────────────────────────────▼──────────────────────┐
│                         SUPABASE PLATFORM                            │
│  ┌───────────┐  ┌──────────────┐  ┌──────────┐  ┌─────────────────┐ │
│  │ Auth      │  │ Postgres DB  │  │ Storage  │  │ Realtime        │ │
│  │ JWT roles │  │ RLS policies │  │ Buckets  │  │ Postgres Changes│ │
│  │ in        │  │ per role +   │  │ assets/  │  │ + Broadcast     │ │
│  │ app_      │  │ project scope│  │ raw/     │  │ notifications   │ │
│  │ metadata  │  │              │  │ delivera-│  │ table           │ │
│  └───────────┘  └──────────────┘  │ bles/    │  └─────────────────┘ │
│                                   └──────────┘                       │
└──────────────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────▼────────────────────────────────────────┐
│                     EXTERNAL / ASYNC                                 │
│   Email (Resend/SendGrid) — invites, approvals, deadline alerts      │
│   PDF generation (@react-pdf/renderer) — proposals, contracts,      │
│   editorial calendar, reports                                        │
└──────────────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| Route Group `(app)` | Internal team workspace — all 8 feature modules | Next.js route group with shared sidebar layout |
| Route Group `(portal)` | Client-facing portal — approvals, calendar, metrics, proposals | Next.js route group with branding-only layout |
| Server Components | Data reads — fetch from Supabase before render, zero client JS | `*.loader.ts` functions called in `page.tsx` |
| Server Actions | Data writes — mutate DB, trigger storage, send emails | `*.actions.ts` thin wrappers over `*.service.ts` |
| Service Layer | Business logic — testable pure functions | `*.service.ts` called from actions and webhooks |
| Supabase Auth | Authentication + role embedding in JWT | `app_metadata.role` = gestor/produtor/criativo/cliente |
| Supabase RLS | Row-level authorization — enforced at DB layer | USING/WITH CHECK policies per table per role |
| Supabase Storage | Binary asset storage — raw uploads + deliverables + brand assets | Buckets: `assets`, `deliverables`, `brand-assets` |
| Supabase Realtime | Push notifications — approval status changes, task assignments | Postgres Changes on `notifications` table |
| @react-pdf/renderer | Server-side PDF — proposals, contracts, reports, calendars | Server Action → PDF buffer → Response download |
| Email provider | Transactional email — invites, approval notifications, alerts | API call from Server Action or service layer |

## Recommended Project Structure

```
src/
├── app/
│   ├── (app)/                      # Internal team app
│   │   ├── layout.tsx              # Sidebar + top nav shell
│   │   ├── middleware.ts           # Redirect if not gestor/produtor/criativo
│   │   ├── dashboard/
│   │   │   ├── page.tsx
│   │   │   ├── _components/
│   │   │   └── _lib/
│   │   │       ├── dashboard.loader.ts
│   │   │       └── dashboard.service.ts
│   │   ├── crm/
│   │   │   ├── page.tsx
│   │   │   ├── [clientId]/
│   │   │   ├── _components/
│   │   │   └── _lib/
│   │   │       ├── crm.actions.ts
│   │   │       ├── crm.loader.ts
│   │   │       ├── crm.service.ts
│   │   │       └── crm.schema.ts
│   │   ├── projects/               # EP-04 — Kanban, tasks, calendar
│   │   ├── production/             # EP-05 — Roteiros, uploads, asset library
│   │   ├── approvals/              # EP-06 — Send for review, track rounds
│   │   ├── editorial/              # EP-07 — Post scheduling, export
│   │   ├── financial/              # EP-08 — Receivables, costs, margins
│   │   ├── metrics/                # EP-09 — Manual metrics, reports
│   │   └── settings/               # EP-01 — User management, roles
│   │
│   ├── (portal)/                   # External client portal
│   │   ├── layout.tsx              # Minimal branded shell, no sidebar
│   │   ├── middleware.ts           # Redirect if not cliente role
│   │   ├── overview/               # Projects + delivery progress
│   │   ├── approvals/              # View + approve deliverables
│   │   ├── calendar/               # Editorial calendar read-only
│   │   ├── metrics/                # Monthly metrics summary
│   │   └── proposals/              # Accept/reject proposals
│   │
│   ├── auth/
│   │   ├── login/
│   │   ├── invite/[token]/         # EP-01 — Client invite flow
│   │   └── reset-password/
│   │
│   └── api/
│       ├── upload/signed-url/      # Server route: generate signed upload URL
│       └── webhooks/               # Future integrations
│
├── components/                     # Shared UI components (design system)
│   ├── ui/                         # Primitive components (Button, Input, etc.)
│   ├── layout/                     # Shell components (Sidebar, TopNav)
│   └── shared/                     # Cross-module components (FileUploader, etc.)
│
├── lib/
│   ├── supabase/
│   │   ├── server.ts               # createServerClient (for Server Components)
│   │   ├── client.ts               # createBrowserClient (for Client Components)
│   │   └── middleware.ts           # Session refresh in middleware.ts
│   ├── pdf/
│   │   ├── templates/              # @react-pdf/renderer templates
│   │   └── generate.ts             # Server-side PDF generation
│   ├── email/
│   │   └── send.ts                 # Email provider wrapper
│   └── utils/
│
└── types/
    ├── database.types.ts           # Generated from Supabase CLI
    └── domain.types.ts             # Business domain types
```

### Structure Rationale

- **(app)/ vs (portal)/**: Separate route groups give completely different root layouts and middleware guards. URLs stay clean (no `/app/` or `/portal/` prefix). Internal team never hits portal routes; client can only reach portal routes.
- **Colocated _lib/ per route**: Loader (reads), actions (thin mutation entry points), service (testable logic), schema (Zod validation) live next to the page they serve. Prevents spaghetti imports across module boundaries.
- **lib/supabase/server.ts vs client.ts**: Server client (with cookies) for Server Components and Server Actions; browser client for Client Components that need Realtime subscriptions.
- **types/database.types.ts**: Always generated from Supabase CLI (`supabase gen types typescript`) — never hand-written. All DB-touching code imports from here.

## Architectural Patterns

### Pattern 1: Role in JWT, enforced at RLS

**What:** Store `role` in Supabase Auth `app_metadata` at user creation. RLS policies read `auth.jwt()->>'role'` via a SECURITY DEFINER helper function. No extra join needed per query.

**When to use:** Every table that has role-based visibility. Always.

**Trade-offs:** Role changes require token refresh (user signs out/in). Acceptable since roles change rarely (Gestor changes a role once). Avoids N+1 profile lookups in RLS.

**Example:**
```sql
-- Helper function (SECURITY DEFINER avoids recursion)
CREATE OR REPLACE FUNCTION get_my_role()
RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER
AS $$
  SELECT (auth.jwt() ->> 'role')::text;
$$;

-- RLS on financial table — Gestor only
CREATE POLICY "gestor_only"
  ON financial_records
  FOR ALL
  USING (get_my_role() = 'gestor')
  WITH CHECK (get_my_role() = 'gestor');

-- RLS on projects — internal team reads, Gestor+Produtor write
CREATE POLICY "internal_team_read"
  ON projects
  FOR SELECT
  USING (get_my_role() IN ('gestor', 'produtor', 'criativo'));

CREATE POLICY "manager_producer_write"
  ON projects
  FOR INSERT WITH CHECK (get_my_role() IN ('gestor', 'produtor'));
```

### Pattern 2: Client Portal Isolation via RLS + client_id scoping

**What:** Cliente role can only see rows linked to their own `client_id`. Every portal-accessible table has a `client_id` FK. RLS checks both role = 'cliente' AND `client_id = get_my_client_id()`.

**When to use:** All tables the client portal reads: `projects`, `deliverables`, `approval_rounds`, `posts`, `metrics`, `proposals`.

**Trade-offs:** Requires `client_id` column on every portal-visible table — adds denormalization but makes RLS policies simple and index-efficient.

**Example:**
```sql
CREATE OR REPLACE FUNCTION get_my_client_id()
RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER
AS $$
  SELECT (auth.jwt() ->> 'client_id')::uuid;
$$;

CREATE POLICY "cliente_own_deliverables"
  ON deliverables
  FOR SELECT
  USING (
    get_my_role() = 'cliente'
    AND client_id = get_my_client_id()
  );
```

### Pattern 3: Resumable Direct-to-Storage Upload

**What:** Large file uploads bypass the Next.js server entirely. Server Action generates a signed upload URL; client uploads directly to Supabase Storage via TUS protocol using tus-js-client or Uppy.

**When to use:** Any file > 6MB — raw video (up to 5GB), ProRes, RAW photos. Standard upload via server for thumbnails/previews only.

**Trade-offs:** Client needs tus-js-client (~20KB). UI must track progress client-side. Cannot process the file server-side before upload (thumbnail generation happens post-upload via DB trigger or webhook).

**Example:**
```typescript
// Server Action — generates signed URL
export async function createUploadUrl(
  projectId: string,
  fileName: string,
  fileSize: number
): Promise<{ uploadUrl: string; token: string; path: string }> {
  const supabase = createServerClient()
  const path = `${projectId}/${crypto.randomUUID()}/${fileName}`
  const { data, error } = await supabase.storage
    .from('deliverables')
    .createSignedUploadUrl(path)
  if (error) throw new Error(error.message)
  return { uploadUrl: data.signedUrl, token: data.token, path }
}

// Client Component — uploads with progress
import { Upload } from 'tus-js-client'
const upload = new Upload(file, {
  endpoint: uploadUrl,
  headers: { 'x-signature': token },
  chunkSize: 6 * 1024 * 1024, // 6MB — fixed, do not change
  onProgress: (bytesSent, bytesTotal) => setProgress(bytesSent / bytesTotal),
  onSuccess: () => onComplete(path),
})
upload.start()
```

### Pattern 4: Versioned Content with Approval Rounds

**What:** Separate tables for `deliverables` (the asset itself) and `approval_rounds` (each review cycle). `deliverables` tracks version number and active flag. `approval_rounds` records client feedback, type checkboxes, and resolution status.

**When to use:** EP-05 (asset versions) and EP-06 (approval workflow).

**Trade-offs:** Querying "latest approved version" requires a join + filter. Worth it: immutable audit trail of all versions and all feedback rounds is a core product value.

**Example:**
```sql
CREATE TABLE deliverables (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id   uuid REFERENCES projects(id),
  client_id    uuid REFERENCES clients(id),   -- for RLS
  title        text NOT NULL,
  version      int NOT NULL DEFAULT 1,
  is_active    boolean NOT NULL DEFAULT true,
  storage_path text NOT NULL,                 -- Supabase Storage path
  file_type    text NOT NULL,                 -- mp4, jpg, raw, etc.
  file_size    bigint,
  status       text NOT NULL DEFAULT 'draft', -- draft|awaiting_approval|approved|revision_requested
  created_by   uuid REFERENCES auth.users(id),
  created_at   timestamptz DEFAULT now()
);

CREATE TABLE approval_rounds (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  deliverable_id  uuid REFERENCES deliverables(id),
  round_number    int NOT NULL,
  status          text NOT NULL DEFAULT 'pending', -- pending|approved|revision_requested
  feedback_text   text,
  feedback_types  text[],                          -- ['timing','color','text','audio']
  client_id       uuid REFERENCES auth.users(id),
  reviewed_at     timestamptz,
  created_at      timestamptz DEFAULT now()
);
```

### Pattern 5: Notification Fan-out via Supabase Realtime

**What:** Server Actions INSERT into a `notifications` table. Client Components subscribe to Postgres Changes on that table filtered by `user_id = auth.uid()`. No polling; no WebSocket server to manage.

**When to use:** Approval status changes, task assignments, deadline alerts, payment received.

**Trade-offs:** Realtime requires Client Component — cannot subscribe in Server Component. Keep the subscriber component small and push it to the leaf of the tree to minimize client JS.

**Example:**
```typescript
// Client Component leaf (NotificationBell.tsx)
'use client'
import { createBrowserClient } from '@/lib/supabase/client'
import { useEffect } from 'react'

export function NotificationBell({ userId }: { userId: string }) {
  const supabase = createBrowserClient()
  useEffect(() => {
    const channel = supabase
      .channel('notifications')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${userId}`,
      }, (payload) => {
        // update local state / toast
      })
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [userId, supabase])
  // ...
}
```

## Data Flow

### Request Flow — Server Component Read

```
Browser requests /projects/[id]
    ↓
Next.js middleware.ts — verify session, check role
    ↓
(app)/projects/[id]/page.tsx (Server Component)
    ↓
_lib/projects.loader.ts — createServerClient() + Supabase query
    ↓ (RLS enforced at Postgres level)
Postgres returns rows matching user's role + project scope
    ↓
Server Component renders HTML with data — no client fetch
    ↓
Browser receives complete HTML
```

### Request Flow — Server Action Write

```
User submits form (e.g., send deliverable for approval)
    ↓
Client Component calls Server Action
    ↓
*.actions.ts — parse + validate with Zod schema
    ↓
*.service.ts — business logic (check round limit, compute status)
    ↓
createServerClient() — Supabase INSERT/UPDATE (RLS enforced)
    ↓
INSERT into notifications table (triggers Realtime)
    ↓
Email service — send notification email
    ↓
revalidatePath() — invalidate cached page data
    ↓
Client sees updated UI
```

### Large File Upload Flow

```
Criativo selects file in FileUploader Client Component
    ↓
Client Component calls createUploadUrl Server Action
    ↓
Server Action: auth check → createSignedUploadUrl() → return URL+token
    ↓
tus-js-client uploads directly to Supabase Storage (chunked 6MB)
    ↓ (progress events update UI)
Upload completes → Client Component calls registerAsset Server Action
    ↓
Server Action: INSERT deliverable record with storage_path
    ↓
Asset appears in asset library
```

### Approval Workflow State Machine

```
deliverable.status transitions:

draft → [Produtor sends] → awaiting_approval
awaiting_approval → [Cliente approves] → approved
awaiting_approval → [Cliente requests changes] → revision_requested
revision_requested → [Criativo uploads new version] → draft (new version row)
approved → [terminal state — immutable]

approval_rounds: one row per round, immutable once reviewed
```

### Real-time Notification Flow

```
Server Action INSERTs notification row
    ↓
Supabase triggers Postgres Changes event
    ↓
Realtime channel pushes to subscribed clients matching user_id
    ↓
Client Component receives payload → updates badge count + toast
```

### Key Data Flows

1. **Client invite:** Gestor creates client record → Supabase Auth invite email → token in URL → `/auth/invite/[token]` sets password + embeds `client_id` in JWT → redirected to portal
2. **PDF export:** User clicks export → Server Action renders @react-pdf template → returns `Response` with `Content-Disposition: attachment; filename=...pdf`
3. **Asset version:** New version upload → new `deliverables` row (version+1) → old version `is_active=false` → new version `is_active=true` and `status='draft'`

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| 0-50 internal users, ~20 active clients | Single Supabase project, Vercel Pro, no changes needed — this is the initial state for StudioMaker |
| 50-500 users, high concurrent uploads | Add Supabase Storage CDN, enable connection pooling (PgBouncer, already included in Supabase), consider splitting buckets by recency |
| 500+ users, heavy PDF generation | Move PDF generation to a dedicated background job (Edge Function or external queue) to avoid serverless timeout on large reports |

### Scaling Priorities

1. **First bottleneck: PDF generation under load.** @react-pdf/renderer is synchronous and blocks the serverless function for the render duration. At high concurrency, use a queue (BullMQ + Redis or Supabase Edge Functions with Deno.serve) and return a "generating" state with polling.
2. **Second bottleneck: Realtime connections.** Supabase Realtime has connection limits per plan. Keep subscriptions narrow (filter by user_id) and unsubscribe on component unmount.

## Anti-Patterns

### Anti-Pattern 1: Separate Next.js Apps for Internal and Portal

**What people do:** Create two separate Next.js deployments — one for internal team, one for client portal — to "enforce" isolation.

**Why it's wrong:** Doubles deployment surface, CI/CD complexity, and shared library maintenance. RLS + route groups + middleware already enforce isolation at a lower cost. Shared Server Actions and service layer become impossible to share cleanly.

**Do this instead:** Use route groups `(app)` and `(portal)` within one Next.js app. Enforce isolation via middleware (check JWT role, redirect if wrong portal) and RLS (Postgres refuses to serve data to wrong role even if a URL is guessed).

### Anti-Pattern 2: Uploading Large Files Through Next.js Server

**What people do:** POST file to a Next.js API route (`/api/upload`), which reads the stream and forwards it to Supabase Storage.

**Why it's wrong:** A 5GB file passing through a serverless function will hit the 4MB request body limit on Vercel, exhaust memory, and time out. Even on a dedicated server it's wasteful — doubles bandwidth and adds latency.

**Do this instead:** Generate a signed upload URL server-side (after auth checks), send it to the client, and let the browser upload directly to Supabase Storage via TUS. The server is never in the data path for the file bytes.

### Anti-Pattern 3: Checking Roles in Middleware/UI Only

**What people do:** Add a role check in Next.js middleware and skip RLS, trusting the middleware to prevent unauthorized access.

**Why it's wrong:** Middleware runs on the edge before the Supabase call, but if any path bypasses middleware (direct API calls, server action exploits, misconfigured routes) the DB has no defense. Service Key leaks bypass all middleware.

**Do this instead:** Defense in depth — middleware blocks unauthorized UI navigation AND RLS blocks unauthorized DB access. Both must be present. Never use Supabase `service_role` key in client-accessible code.

### Anti-Pattern 4: Fat Server Actions with Business Logic Inline

**What people do:** Write 100-line Server Actions with DB queries, business logic, email sending, and PDF generation inline.

**Why it's wrong:** Untestable. Hard to reuse from webhooks or cron jobs. Harder to audit. When a business rule changes (e.g., approval round limit logic) it's buried in a Server Action instead of a service.

**Do this instead:** Keep Server Actions under 20 lines — validate input (Zod), call a service function, handle response. Business logic lives in `*.service.ts`, which is a plain function testable with Vitest.

### Anti-Pattern 5: Storing Role in Profiles Table Only (No JWT Claim)

**What people do:** Store `role` in a `profiles` table and JOIN it in every RLS policy.

**Why it's wrong:** Every single DB query now has an implicit subquery to check the profiles table. At hundreds of concurrent users this becomes a performance bottleneck. Also risks recursive RLS if the profiles table itself has RLS.

**Do this instead:** Store `role` in `app_metadata` via Supabase Admin API at user creation/role change. Read it from `auth.jwt() ->> 'role'` in RLS helper functions — no join needed.

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| Supabase Auth | `createServerClient` in Server Components/Actions; `createBrowserClient` in Client Components | Use `@supabase/ssr` package — replaces deprecated `auth-helpers-nextjs` |
| Supabase Storage | Signed upload URLs from Server Action; direct TUS upload from client | Use `project-id.storage.supabase.co` hostname for uploads, not the API gateway |
| Supabase Realtime | `createBrowserClient` in leaf Client Components; subscribe to Postgres Changes | One channel per feature (not per component) to minimize connection count |
| Email provider (Resend) | Server Action → Resend SDK → transactional email | Never call from Client Component — API key exposure risk |
| @react-pdf/renderer | Server Action → `renderToBuffer()` → `new Response(buffer, ...)` | Register custom fonts at module init; cache font loading |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| `(app)` ↔ `(portal)` | No direct communication — both read from same Supabase DB | RLS enforces what each portal can see |
| Route page ↔ service layer | Server Component calls loader.ts; Client Component calls Server Action which calls service.ts | Never call service.ts directly from a Client Component |
| Storage ↔ DB | Storage path stored in `deliverables.storage_path`; DB is source of truth for metadata | Delete storage object when deliverable row is deleted (via DB trigger or explicit service call) |
| Realtime ↔ Server Actions | Server Action writes to DB → Realtime detects change → Client notified | Do not use Broadcast for notifications — Postgres Changes on notifications table is more reliable and auditable |
| Notifications table ↔ email | Server Action INSERTs notification row AND calls email service in same transaction boundary | If email fails, notification row still exists — eventual consistency acceptable |

## Database Schema: Core Tables

```sql
-- Users are in auth.users (Supabase managed)
-- role stored in auth.users.raw_app_meta_data->>'role'

profiles (
  id uuid PK → auth.users(id),
  full_name text,
  avatar_url text,
  -- no role column here — role is in JWT
)

clients (
  id uuid PK,
  razao_social text,
  cnpj_cpf text UNIQUE,
  contact_email text,
  contact_phone text,
  segment text,
  is_active boolean,
  created_by uuid → auth.users(id),
  created_at timestamptz
)

projects (
  id uuid PK,
  client_id uuid → clients(id),     -- denormalized for RLS
  title text,
  description text,
  status text,                       -- active|paused|completed|archived
  start_date date,
  end_date date,
  max_revision_rounds int DEFAULT 3,
  created_by uuid → auth.users(id),
  created_at timestamptz
)

deliverables (
  id uuid PK,
  project_id uuid → projects(id),
  client_id uuid → clients(id),     -- denormalized for RLS
  title text,
  version int DEFAULT 1,
  is_active boolean DEFAULT true,   -- only one active per title per project
  storage_path text,
  file_type text,
  file_size bigint,
  status text,                       -- draft|awaiting_approval|approved|revision_requested
  created_by uuid → auth.users(id),
  created_at timestamptz
)

approval_rounds (
  id uuid PK,
  deliverable_id uuid → deliverables(id),
  round_number int,
  status text,                       -- pending|approved|revision_requested
  feedback_text text,
  feedback_types text[],
  reviewer_id uuid → auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz
)

notifications (
  id uuid PK,
  user_id uuid → auth.users(id),    -- recipient; Realtime filters by this
  type text,                         -- approval_submitted|task_assigned|deadline_alert|etc
  payload jsonb,
  read boolean DEFAULT false,
  created_at timestamptz
)

financial_records (
  id uuid PK,
  project_id uuid → projects(id),
  client_id uuid → clients(id),
  type text,                         -- receivable|cost|commission
  amount numeric(12,2),
  status text,                       -- pending|received|overdue
  due_date date,
  received_at timestamptz,
  created_by uuid → auth.users(id),
  created_at timestamptz
)
```

## Suggested Build Order (Phase Dependencies)

```
Phase 1: Foundation
  Auth + RLS + role system + profiles
  (Everything else depends on this)

Phase 2: Core internal shell
  (app) route group + layout + middleware
  Client record (CRM base)
  (All modules need client context)

Phase 3: Projects + Production
  Projects CRUD + Kanban
  Deliverables + asset upload (TUS pattern)
  (Approvals depend on deliverables existing)

Phase 4: Client portal + Approvals
  (portal) route group + invite flow
  Approval workflow + version tracking
  Realtime notifications
  (Client can't be onboarded before projects exist)

Phase 5: Editorial + Financial
  Post scheduling + calendar export
  Financial records + PDF reports
  (Lower coupling — can ship independently)

Phase 6: Metrics + Polish
  Manual metrics entry + report generation
  Dashboard KPIs
  (Needs data from earlier phases to be meaningful)
```

## Sources

- [Next.js Route Groups — official docs](https://nextjs.org/docs/app/api-reference/file-conventions/route-groups)
- [Next.js App Router Project Structure (MakerKit)](https://makerkit.dev/blog/tutorials/nextjs-app-router-project-structure)
- [Supabase Row Level Security — official docs](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [Supabase RLS Best Practices (MakerKit)](https://makerkit.dev/blog/tutorials/supabase-rls-best-practices)
- [Supabase Resumable Uploads — official docs](https://supabase.com/docs/guides/storage/uploads/resumable-uploads)
- [Supabase Storage v3: Resumable Uploads announcement](https://supabase.com/blog/storage-v3-resumable-uploads)
- [Supabase Realtime with Next.js — official docs](https://supabase.com/docs/guides/realtime/realtime-with-nextjs)
- [Puppeteer vs @react-pdf/renderer production comparison](https://dev.to/iurii_rogulia/pdf-generation-on-the-server-puppeteer-vs-react-pdfrenderer-a-production-comparison-44cg)
- [Supabase Storage Access Control — official docs](https://supabase.com/docs/guides/storage/security/access-control)
- [SaaS Architecture Patterns with Next.js](https://vladimirsiedykh.com/blog/saas-architecture-patterns-nextjs)

---
*Architecture research for: Content production management system (StudioMaker)*
*Researched: 2026-06-28*
