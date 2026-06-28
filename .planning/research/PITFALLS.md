# Pitfalls Research

**Domain:** Content production management system (video/photo for social media) — Next.js App Router + Supabase
**Researched:** 2026-06-28
**Confidence:** MEDIUM (web sources, confirmed against official Supabase docs and GitHub issues)

---

## Critical Pitfalls

### Pitfall 1: Supabase Storage — Wrong Chunk Size Stalls All Large Uploads

**What goes wrong:**
Files larger than 6MB stall silently at the chunk boundary when using TUS resumable uploads. The upload appears to start, reaches approximately 6MB, then hangs indefinitely or returns a cryptic TUS error. This affects every upload above 6MB — all videos and RAW photos.

**Why it happens:**
Supabase Storage v3 uses TUS protocol with a hardcoded server-side chunk size of exactly 6MB. Developers either omit the `chunkSize` option entirely (defaulting to a different value in the TUS client library) or configure it to a "logical" value like 5MB or 10MB. The mismatch between client chunk size and server expectation causes the upload to stall at the chunk boundary.

**How to avoid:**
Configure `chunkSize: 6 * 1024 * 1024` explicitly in every TUS upload call. Use the direct storage hostname (`https://<project-id>.storage.supabase.co`) not the project URL for performance. Implement retry logic with progressive delays `[0, 3000, 5000, 10000, 20000]`. Set `removeFingerprintOnSuccess: true` to allow re-uploads of identical files. For files over 5GB, the project must be on the Pro plan.

**Warning signs:**
- Upload progress bar stalls at or near 6MB
- TUS client logs showing `failed to resume upload` errors
- GitHub issue #563 on supabase/storage and Discussion #29676 are exact reproductions

**Phase to address:**
EP-05 (Produção e Assets) — file upload implementation. Must be addressed before any file upload feature ships.

---

### Pitfall 2: Supabase RLS — auth.uid() Per-Row Evaluation Kills Performance

**What goes wrong:**
RLS policies that call `auth.uid()` directly (not wrapped in a subquery) re-evaluate the function for every row in every query. On tables with tens of thousands of rows, queries that should take milliseconds take 11,000ms. The system becomes unusable as data grows.

**Why it happens:**
PostgreSQL's query planner cannot cache the result of `auth.uid()` when it appears inline in a policy expression. It must call the function for each row. The fix — wrapping in `(select auth.uid())` — allows the planner to run it once as an "initPlan" and reuse the result. This is documented but counterintuitive and easy to miss.

**How to avoid:**
Every RLS policy must use the wrapped form:
```sql
-- Wrong (11,000ms on large tables)
create policy "users see own rows" on deliveries
  for select using (user_id = auth.uid());

-- Correct (7ms on same table)
create policy "users see own rows" on deliveries
  for select using (user_id = (select auth.uid()));
```
Apply the same pattern to `auth.jwt()`. Add indexes on every column referenced in RLS policies (`user_id`, `client_id`, `project_id`). For security definer functions called in policies, wrap them identically.

**Warning signs:**
- Slow page loads that worsen as table rows increase
- Dashboard queries taking 1-3 seconds on moderate data volumes
- `EXPLAIN ANALYZE` showing function evaluations equal to row count

**Phase to address:**
EP-01 (Auth setup) and every phase that introduces a new table with RLS. Establish the pattern in the first migration and enforce via code review.

---

### Pitfall 3: Supabase RLS — Tables Left Without RLS Enable Data Exposure

**What goes wrong:**
Any table without RLS enabled is fully readable and writable by any request using the public anon key. CVE-2025-48757 (May 2025) disclosed that 10.3% of analyzed production apps had this exact problem — unauthenticated users could read all rows of sensitive tables.

**Why it happens:**
RLS is disabled by default on all new Postgres tables. Developers enable it on tables they remember, but miss tables added later in the project. The Supabase SQL editor bypasses RLS entirely, giving false confidence during development.

**How to avoid:**
Enable RLS immediately in the migration that creates each table: `ALTER TABLE <table> ENABLE ROW LEVEL SECURITY;`. Add `ALTER TABLE <table> FORCE ROW LEVEL SECURITY;` for superuser connections. Never test policies through the SQL Editor — always use the client SDK with an anon key. Create a CI check that queries `pg_tables` to find any table without RLS enabled.

**Warning signs:**
- New tables created without explicit `ENABLE ROW LEVEL SECURITY` in migration
- Supabase dashboard shows table as "RLS disabled"
- Client queries returning data without auth token

**Phase to address:**
Every phase that introduces database tables. Establish as a mandatory migration convention from EP-01 onward.

---

### Pitfall 4: Supabase RLS — Enabling Without Policies Returns Invisible Empty Results

**What goes wrong:**
A table has RLS enabled but no policies defined. Every query returns zero rows with no error. The application appears broken (empty lists, missing data) but produces no error messages. Developers spend hours debugging data that "disappeared."

**Why it happens:**
By design, PostgreSQL denies all access when RLS is enabled with no policies. An empty policy set is a valid deny-all state. This is correct behavior but it fails silently, which makes it hard to distinguish from a query bug.

**How to avoid:**
Always create at least one policy immediately after enabling RLS, even if it's just the admin/service role policy. Structure migrations to: (1) create table, (2) enable RLS, (3) add policies — never leave step 3 pending. The pattern `ENABLE ROW LEVEL SECURITY` followed immediately by policy definitions in the same migration file prevents split-state.

**Warning signs:**
- Suddenly empty data after a migration
- No error in application logs, just empty arrays
- Works in SQL Editor but not in client SDK

**Phase to address:**
Every phase introducing new tables — especially EP-01, EP-02, EP-04.

---

### Pitfall 5: Supabase Storage Buckets — Public Bucket Exposes Private Files

**What goes wrong:**
Client video deliveries, PDF contracts, and financial reports become publicly accessible to anyone who guesses or discovers the URL pattern. There is no access control — the URL itself is the credential.

**Why it happens:**
Supabase Storage defaults and many scaffolded examples use public buckets for simplicity. A public bucket bypasses all RLS policies: any URL is accessible without authentication or signed URL. Developers create one bucket for everything and set it public for easy asset display.

**How to avoid:**
Every bucket containing user-generated content or client data must be private. Use signed URLs with short expiration (15 minutes for playback, 5 minutes for download initiation) generated server-side on each request. Public buckets are acceptable only for intentionally public assets: logos, product thumbnails, open documentation. Structure buckets by data sensitivity: `public-assets/` (public bucket) and `client-deliveries/`, `contracts/`, `assets-library/` (all private buckets with RLS on `storage.objects`).

**Warning signs:**
- Single bucket used for all file types
- Direct `supabase.storage.from('...').getPublicUrl(...)` used for client videos
- Supabase dashboard shows bucket as "Public"

**Phase to address:**
EP-05 (asset uploads) and EP-03 (PDF contracts). Configure bucket structure before any upload feature is built.

---

### Pitfall 6: Supabase Auth Middleware — Database Queries in Next.js Middleware Fail Silently

**What goes wrong:**
Role-based route protection breaks. Attempts to query the `profiles` table (to check if user is Gestor vs Cliente) from Next.js middleware return empty data even with the service role key. The middleware cannot distinguish roles, so it either blocks all users or grants access to everyone.

**Why it happens:**
Next.js middleware runs on the Edge Runtime. Edge Runtime has strict Node.js API limitations: no full TCP connections, no connection pooling, and no Supabase JS client database queries. Middleware can only read from JWT claims, cookies, and request headers — not from Postgres.

**How to avoid:**
Store the user role in the Supabase JWT custom claims (via `auth.users.raw_app_meta_data` set by a trigger or admin function on user creation). Middleware reads `session.user.app_metadata.role` from the JWT — no database roundtrip needed. Reserve database authorization checks for Server Components and Server Actions which run in the Node.js runtime. Layer the protection: middleware handles fast route-group redirects (authenticated vs unauthenticated), Server Components enforce granular permissions.

**Warning signs:**
- `supabase.from('profiles').select()` in middleware file returns null/empty
- Users can access routes they shouldn't, or all users get redirected
- Console errors about Edge Runtime API limitations

**Phase to address:**
EP-01 (authentication and profiles). The JWT claims strategy must be implemented before any role-based routing is added.

---

### Pitfall 7: Supabase Realtime — Leaked Channel Connections Exhaust Connection Budget

**What goes wrong:**
The system works fine with a few users but breaks in production when connection count approaches the plan limit (200 on free, 500 on Pro). New subscriptions fail silently — notifications stop delivering, approval status stops updating, without any error shown to users.

**Why it happens:**
React components subscribe to Supabase Realtime channels on mount but fail to unsubscribe on unmount. In a single-page application with navigation, each route change accumulates a dead channel. Channels are not garbage collected automatically. Over time, every active session holds 5-20 leaked channels, exhausting the project's concurrent connection budget.

**How to avoid:**
Every `supabase.channel()` call must be paired with a cleanup function: `return () => supabase.removeChannel(channel)`. For React, this goes in the `useEffect` cleanup. For notifications shared across components, create a singleton channel at the app level (not per component). Re-use channels by topic — one `notification-{userId}` channel per user session, not one per component.

**Warning signs:**
- Notification delivery becomes unreliable as users count grows
- Supabase dashboard showing channel count near plan limit
- Subscription failures appearing in logs with no application-level error

**Phase to address:**
EP-06 (approval notifications) and EP-04 (task notifications). Establish the channel lifecycle pattern before any realtime feature ships.

---

### Pitfall 8: PDF Generation — Puppeteer/Chromium Cannot Run on Vercel Serverless

**What goes wrong:**
PDF generation works in local development but fails completely on Vercel deployment. Error messages reference missing system libraries (`libnss3`, `libgbm`) or exceed the 50MB function size limit. Even with workarounds, cold starts take 15-30 seconds, making the feature unusable.

**Why it happens:**
Puppeteer bundles a full Chromium binary (~100MB). Vercel's default serverless functions have a 50MB size limit. Even with the Lambda runtime at 250MB, system libraries required by Chromium are absent in the serverless container. Each invocation spins up a browser instance consuming 400-600MB of memory.

**How to avoid:**
Use `@react-pdf/renderer` for all PDF generation in this project. It runs as pure Node.js with no browser dependency, well within serverless limits, and generates PDFs from React component trees — which matches the existing Next.js component model. Register custom fonts explicitly (system fonts do not transfer to PDFs). Render PDFs in a dedicated API route or Server Action, not in edge functions. If browser-accurate rendering is ever required, use a dedicated PDF microservice or SaaS (DocRaptor, WeasyPrint on a persistent server) rather than embedding Puppeteer.

**Warning signs:**
- PDF generation code importing `puppeteer` or `chromium-min`
- Vercel build logs showing oversized function bundles
- Font rendering issues (replacement boxes for special characters)

**Phase to address:**
EP-03 (proposals/contracts PDF), EP-07 (editorial calendar PDF export), EP-09 (metrics report PDF). Must be decided and scaffolded before the first PDF feature.

---

### Pitfall 9: Next.js App Router — Over-Using "use client" Defeats Server Components

**What goes wrong:**
The application ships large JavaScript bundles to the client, slow initial page loads, and loses the security benefit of server-side data fetching. Database credentials and internal logic leak into client-side code. CRUD-heavy admin panels become slow because every page requires client-side data fetching.

**Why it happens:**
Developers familiar with the Pages Router add `'use client'` to every component by habit, or add it to a parent component that then forces all children to be client components. The `'use client'` directive means "this component requires JavaScript" not "this component renders only in the browser" — the misunderstanding spreads through the codebase.

**How to avoid:**
Default every component to Server Component. Only add `'use client'` when the component needs: event handlers (onClick, onChange), state (useState, useReducer), effects (useEffect), or browser APIs (window, localStorage). Fetch all data in Server Components using async/await directly. Use the Server Component → Client Component composition pattern: Server Component fetches data, passes it as props to a small Client Component that handles interaction. For the admin panel, 80% of components should be Server Components.

**Warning signs:**
- `'use client'` at top of files that contain no hooks or event handlers
- `useEffect` fetching data that could be fetched in a parent Server Component
- Bundle size larger than expected for a CRUD-only view

**Phase to address:**
Established from the project scaffold in EP-01. Enforce via ESLint rule or code review checklist in every phase.

---

### Pitfall 10: Approval Workflow — Status as Boolean Flags Instead of State Machine

**What goes wrong:**
The approval workflow becomes impossible to audit, extend, or debug. States like "approved" and "requires changes" stored as separate booleans allow impossible combinations (both true simultaneously). Adding a third approval round requires a schema migration and scattered conditional logic across the codebase.

**Why it happens:**
The initial implementation treats approval as a simple yes/no decision. Booleans (`is_approved`, `has_feedback`) are added incrementally as requirements emerge. By the time multi-round approval is needed, the boolean pattern is embedded throughout the application.

**How to avoid:**
Model content status as an explicit enum state machine from day one:
```
draft → pending_review → approved
                     ↓
              changes_requested → pending_review (back)
```
Store as a single `status` enum column with a Postgres `CHECK` constraint limiting transitions. Record every status change in an `approval_events` audit table (immutable append-only log) with `status_from`, `status_to`, `actor_id`, `comment`, `timestamp`. The `round_number` tracks which revision cycle is current. Previous file versions must be immutable — create new version records, never mutate old ones.

**Warning signs:**
- Multiple boolean columns representing approval state (`is_approved`, `awaiting_feedback`, `is_rejected`)
- No audit table tracking state transitions
- Status logic scattered across multiple components and API routes

**Phase to address:**
EP-06 (approval portal). The schema must be correct before any approval UI is built.

---

### Pitfall 11: Supabase Realtime — RLS Silently Blocks Postgres Changes Subscriptions

**What goes wrong:**
Real-time approval status updates and notifications stop working for some users but not others, with no error messages. The subscription appears to be active but no events arrive. Debugging is extremely difficult because the failure is silent.

**Why it happens:**
Supabase Postgres Changes subscriptions are gated by the user's RLS SELECT policy on the subscribed table. If a user's session does not pass the SELECT policy for a row, that change event is filtered out silently. This is correct security behavior but surprises developers who assume subscriptions work independently of RLS.

**How to avoid:**
When adding a Postgres Changes subscription, simultaneously verify the SELECT RLS policy allows the subscriber to see the rows they want to subscribe to. Test subscriptions as the actual client user (anon key with user JWT), not as a superuser. For notifications tables, ensure the RLS policy allows the target user to read their own notification rows.

**Warning signs:**
- Realtime subscription active (no connection error) but zero events received
- Events arrive in SQL Editor but not in the client application
- Problem affects some users but not others (those with vs without SELECT policy access)

**Phase to address:**
EP-06 (approval notifications) and EP-04 (task notifications). Test realtime with client-role JWTs, not admin sessions.

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Standard upload (non-resumable) for all files | Simpler implementation | Files >5GB fail; uploads not resumable on network drop | Never — this project requires up to 5GB uploads |
| Single `storage.objects` RLS policy for all clients | Faster to write | Client A can access Client B's files if they know the path | Never |
| Role stored only in `profiles` table, not JWT claims | Simpler user creation flow | Middleware cannot read role; double DB hit on every request | Only if deferring middleware-based route protection |
| `'use client'` on layout components | Avoid prop drilling | Entire subtree becomes client-rendered; kills SSR benefits | Never on layout or data-fetching components |
| Approval status as booleans | Quick to add each flag | Impossible states, no audit trail, brittle multi-round logic | Never — implement state machine from day one |
| Public storage bucket for client deliveries | No signed URL complexity | All client videos/files publicly accessible via URL | Never for private client content |
| One Realtime channel per component | Simple subscription logic | Channel leak exhausts connection limit within days | Never — use per-user singleton channels |

---

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| Supabase Storage TUS | Default or custom chunk size in tus-js-client | Hardcode `chunkSize: 6 * 1024 * 1024` exactly |
| Supabase Storage TUS | Use standard project URL | Use direct storage URL: `https://<project-id>.storage.supabase.co` |
| Supabase Auth + Next.js middleware | Query `profiles` table in middleware | Store role in `app_metadata` JWT claims; read from session |
| Supabase Realtime | One channel per component | One channel per user session; share via context/singleton |
| Supabase Realtime | Subscribe to analytics/logs tables | Use Broadcast for high-frequency events; Postgres Changes for user data only |
| @react-pdf/renderer | System fonts in PDF templates | Register custom fonts explicitly; embed font files in project |
| Supabase Storage | Public bucket for client deliveries | Private bucket + server-generated signed URLs with short TTL |
| Next.js Server Actions | DB queries without authorization check | Always verify `session.user.app_metadata.role` in every Server Action |

---

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| `auth.uid()` inline in RLS policies | Pages load slowly, worsens with data growth | Use `(select auth.uid())` form everywhere | ~10K rows in RLS-protected tables |
| Missing index on `client_id`, `project_id` in RLS | Slow dashboard queries | Add index in same migration as RLS enable | ~5K rows per table |
| Kanban board re-rendering entire list on drag | Drag feels sluggish, drops frames | Use `React.memo` on card components; virtualize lists over 50 items | ~30 cards in a single column |
| PDF generation in the request path | API route times out on large reports | Generate PDF async, store in Storage, return download link | Reports with >10 pages |
| Fetching all projects/tasks without pagination | Dashboard load time grows linearly | Add cursor pagination from day one | ~200 rows |
| Supabase Realtime on analytics/metrics tables | WAL processing lag spikes | Never subscribe to high-write tables; use polling instead | >100 writes/minute to subscribed table |

---

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| RLS disabled on any table | Full data exposure via anon key | Enable RLS + policy in same migration; CI check for tables without RLS |
| `user_metadata` used in RLS policies | Users can escalate privileges by modifying their own metadata | Use only `app_metadata` (server-only) for role claims |
| Service role key in client-side code | Bypasses all RLS; full database access | Service role key only in Server Actions and API routes with no client exposure |
| Public storage bucket for private content | Files accessible to anyone with URL | Private buckets for all user-generated content; signed URLs server-side |
| No IP/timestamp in approval acceptance record | Disputed contract acceptance | Record `accepted_at`, `accepted_ip`, `user_agent` on contract/proposal acceptance |
| Client can submit arbitrary `status` in form | Workflow bypass | Status transitions validated server-side only; client never sets status directly |
| No rate limiting on file upload endpoint | Storage exhaustion attack | Enforce per-user upload quotas in RLS or middleware |

---

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| Upload progress with no resumability indicator | User retries from start after connection drop | Show TUS resume state; "Resuming upload..." on reconnect |
| Approval feedback form with no required comment | Vague rejections increase revision cycles | Comment required on "request changes"; checkboxes for change type are predefined |
| Multi-round approval with no round counter | Client and team lose track of revision history | Display "Round 2 of 3 allowed" prominently; alert when limit approached |
| Calendar drag-and-drop with no undo | Accidental reschedules break editorial plan | Optimistic update + immediate undo toast (5-second window) |
| Notification badge count without detail | User clicks notification, cannot find new item | Notifications link directly to the specific approval/task |
| PDF export that blocks the UI | User thinks app crashed on large exports | Async PDF generation with progress indicator or email delivery |

---

## "Looks Done But Isn't" Checklist

- [ ] **Large file upload:** Works with small test files — verify with actual 2-4GB MP4 files before demo. Check TUS chunk size is exactly 6MB.
- [ ] **RLS policies:** Tested as admin — verify from client SDK with anon key + user JWT for each role (Gestor, Produtor, Criativo, Cliente).
- [ ] **Route protection:** Authenticated-only check passes — verify that a Cliente JWT cannot access `/dashboard` internal routes.
- [ ] **Realtime notifications:** Works in single tab — verify across two browser sessions simultaneously; verify cleanup on tab close.
- [ ] **PDF export:** Renders correctly in development — deploy to Vercel and verify fonts load and no serverless size limit errors occur.
- [ ] **Approval state machine:** Happy path works — verify rejection → revision → re-submission cycle completes correctly without creating duplicate records.
- [ ] **Storage bucket privacy:** Download link works in browser — verify that unauthenticated request to the same URL returns 403.
- [ ] **JWT role claims:** Role visible in session — verify that changing role in `profiles` table does not take effect until user signs out and back in (JWT must be refreshed).

---

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| TUS chunk size wrong | LOW | Fix `chunkSize` config; in-progress uploads need new signed URLs |
| RLS not enabled on table | HIGH | Enable RLS + add policies in migration; audit which data was exposed; notify if sensitive |
| Public bucket with private files | HIGH | Change bucket to private; rotate all existing public URLs to signed URLs; existing direct URLs remain live (storage does not invalidate them) |
| Approval workflow as booleans → needs state machine | HIGH | Schema migration to add `status` enum; data migration to convert boolean states; audit table cannot be reconstructed retroactively |
| Leaked Realtime channels hit limit | LOW | Hotfix the unmount cleanup; connections drain within minutes of fix deploy |
| PDF generation fails on Vercel | MEDIUM | Switch to `@react-pdf/renderer`; rewrite templates; no data migration needed |
| Middleware role check broken | MEDIUM | Add role to JWT claims via Supabase trigger; re-deploy middleware; users need to re-login to get new JWT |

---

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| TUS chunk size (P1) | EP-05 — file upload scaffold | Upload a 3GB file in staging; verify completion |
| RLS auth.uid() performance (P2) | All phases introducing tables | `EXPLAIN ANALYZE` on key queries; check no inline `auth.uid()` |
| Tables without RLS (P3) | Every phase with migrations | CI query: `SELECT tablename FROM pg_tables WHERE schemaname='public' AND NOT rowsecurity` |
| RLS enabled without policies (P4) | Every phase with migrations | Integration test: anon request to each endpoint returns expected data |
| Public bucket exposure (P5) | EP-05, EP-03 | Unauthenticated curl to signed URL returns 403 after expiry |
| Middleware DB query failure (P6) | EP-01 — auth scaffold | Test role-based redirect as each of the 4 roles |
| Realtime channel leaks (P7) | EP-04, EP-06 — notification features | Load test: 20 users navigating; check channel count in Supabase dashboard |
| PDF generation serverless failure (P8) | EP-03 — first PDF feature | Deploy to Vercel, generate 10-page PDF, verify render and font |
| use client over-use (P9) | Project scaffold | Bundle analyzer; no data-only components with use client |
| Approval state machine (P10) | EP-06 — approval workflow | Test full round-trip: submit → request changes → resubmit → approve |
| Realtime RLS blocking subscriptions (P11) | EP-04, EP-06 | Subscribe as Cliente role; verify events arrive on own deliveries only |

---

## Sources

- [Supabase Docs — Resumable Uploads](https://supabase.com/docs/guides/storage/uploads/resumable-uploads)
- [Supabase Docs — Upload File Size Restrictions](https://supabase.com/docs/guides/troubleshooting/upload-file-size-restrictions-Y4wQLT)
- [Supabase Storage v3 Blog Post](https://supabase.com/blog/storage-v3-resumable-uploads)
- [Supabase Docs — RLS Performance and Best Practices](https://supabase.com/docs/guides/troubleshooting/rls-performance-and-best-practices-Z5Jjwv)
- [Supabase RLS Common Mistakes + CVE-2025-48757](https://vibeappscanner.com/supabase-row-level-security)
- [Supabase RLS Best Practices — MakerKit](https://makerkit.dev/blog/tutorials/supabase-rls-best-practices)
- [Supabase Realtime in Production (AgileSoftLabs, 2026)](https://www.agilesoftlabs.com/blog/2026/05/supabase-realtime-in-production-what)
- [Supabase Realtime Limits](https://supabase.com/docs/guides/realtime/limits)
- [Supabase Storage Access Control](https://supabase.com/docs/guides/storage/security/access-control)
- [PDF Generation — Puppeteer vs @react-pdf/renderer](https://dev.to/iurii_rogulia/pdf-generation-on-the-server-puppeteer-vs-react-pdfrenderer-a-production-comparison-44cg)
- [Next.js Auth Guide — Role-Based Routing 2026](https://codingclave.com/guides/nextjs-role-based-routing-guide-2026)
- [GitHub — Supabase CLI TUS Issue #2729](https://github.com/supabase/cli/issues/2729)
- [GitHub — Supabase Storage TUS Issue #563](https://github.com/supabase/storage/issues/563)
- [Role Based Authorization in Middleware Discussion #29482](https://github.com/orgs/supabase/discussions/29482)

---
*Pitfalls research for: StudioMaker — content production management (Next.js + Supabase)*
*Researched: 2026-06-28*
