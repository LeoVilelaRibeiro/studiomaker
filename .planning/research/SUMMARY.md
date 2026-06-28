# Project Research Summary

**Project:** StudioMaker — Sistema de Gerenciamento de Produtora  
**Domain:** Content production management SaaS (video/photo approval for social media agencies)  
**Researched:** 2026-06-28  
**Confidence:** MEDIUM

---

## Executive Summary

StudioMaker is a specialized workflow and approval platform for Brazilian content production agencies. The expert approach centers on **role-based access control from the database layer up** (RLS-enforced), **direct-to-storage file uploads** for large video/photo assets (up to 5GB), and a **clear separation between internal team tools and client portal** that share the same database but never collide via middleware + RLS enforcement.

The recommended stack is **Next.js 15 (App Router) + Supabase + TypeScript**, chosen to eliminate separate API/auth/storage services and make type-safe Server Components the default for CRUD-heavy workflows. This stack is production-proven for single-tenant SaaS at this scale (under 50 internal users, ~20 active clients).

**Critical risk:** Security and performance at the database layer. Supabase RLS has a dozen well-documented pitfalls—wrong TUS chunk size stalls 5GB transfers, inline `auth.uid()` in policies causes 11s queries instead of 7ms, tables without RLS expose all data via anon key. **Mitigation:** Establish security patterns in Phase 1, enforce by code review in every phase, perform pre-launch security audit (RLS policies, signed URL expiry, channel cleanup, bucket privacy).

---

## Key Findings

### Recommended Stack

**Core:** Next.js 15 App Router (Server Components + Server Actions eliminate API layer), Supabase (Auth + Postgres + Storage + Realtime in one platform), TypeScript 5.x, Tailwind CSS 4.x + shadcn/ui

**File uploads (critical):** Uppy 4.x + @uppy/tus 4.x with hardcoded `chunkSize: 6 * 1024 * 1024` bytes. Signed upload URLs generated server-side; files bypass Next.js server. Direct TUS to Supabase Storage.

**PDF & rich text:** @react-pdf/renderer 4.x (pure Node.js, Vercel-compatible, no Chromium), Tiptap 2.x (rich editor, ProseMirror-based)

**UI/state:** @dnd-kit/core 6.x (Kanban/drag-drop), @fullcalendar/react 6.x (editorial calendar), react-player 2.x (video), Zustand 5.x + @tanstack/react-query 5.x

**Auth pattern:** Role in Supabase `app_metadata` JWT claims (no DB roundtrip in middleware), RLS policies read from JWT. Four roles: Gestor, Produtor, Criativo, Cliente.

See: `.planning/research/STACK.md`

### Expected Features

**MVP Launch (table stakes):**
- Auth + 4-role RBAC with portal isolation
- Client CRM (CNPJ, contacts, internal notes)
- Project + Kanban board with task checklists
- Large-file upload (resumable, up to 5GB)
- Content approval portal (video player inline, photo lightbox, approve/request-changes with comment)
- Version tracking (v1, v2, vN; only active version editable)
- Client portal via 72h invite link
- Editorial calendar (monthly, drag-reschedule per platform)
- Financial receivables + payment marking + overdue alerts
- Email notifications (approvals, assignments, payment reminders)

**v1.x (after validation):** Proposals/contracts with PDF, metrics entry + branded PDF report, asset library per client, revision round limits with cost tracking, freelancer commissions

**Defer (v2+):** Shoot scheduling with conflict detection, real-time chat (async is the pattern), social media publishing APIs, multi-tenancy, mobile native apps, AI content generation

**Differentiators:** Revision limits with cost tracking (Frame.io/Wipster don't have), feedback type checkboxes (timing/color/text/audio), client-visible editorial calendar, consolidated financial tracking, branded PDF reports, freelancer commission tracking

See: `.planning/research/FEATURES.md`

### Architecture Approach

**One Next.js app, two portals:** Route group `(app)/` (internal team, full sidebar) + `(portal)/` (clients, branded minimal layout). Middleware redirects by JWT role. RLS policies enforce data visibility at database layer.

**Security layers:** Middleware role check → RLS policies block unauthorized DB access → Server Actions validate with Zod. Defense in depth.

**Large file pattern:** Server Action generates signed URL → browser uploads directly to Supabase Storage via TUS → Client Component registerAsset Server Action → asset appears. Files never touch Next.js server.

**Version + approval state machine:** `deliverables` table (asset + version + active flag) separate from `approval_rounds` table (immutable feedback log). Status enum (draft→pending_review→approved or changes_requested→pending_review) prevents impossible states.

**Realtime notifications:** Server Action INSERTs → Supabase Realtime Postgres Changes → Client Component subscriptions. One channel per user session (prevents leak exhausting connection budget).

**Major components:** (1) Supabase Auth + JWT role claims, (2) Postgres + RLS per-row enforcement, (3) Storage with signed URLs + TUS, (4) Server Components (data before render), (5) Server Actions (thin validation + service calls), (6) Realtime subscriptions (leaf-level, cleaned up)

See: `.planning/research/ARCHITECTURE.md`

### Critical Pitfalls

**Top 11 risks with prevention:**

1. **TUS Chunk Size (CRITICAL)** — Uploads stall at 6MB if chunk size mismatches. Fix: hardcode `6 * 1024 * 1024`, use direct storage hostname, test 3GB file before launch.

2. **RLS Performance (CRITICAL)** — `auth.uid()` inline in policies causes 11s queries. Fix: wrap as `(select auth.uid())`, add indexes, test EXPLAIN ANALYZE.

3. **Tables Without RLS (CRITICAL)** — Public read via anon key (CVE-2025-48757). Fix: enable RLS in migration, CI check, never test in SQL Editor.

4. **RLS Without Policies (CRITICAL)** — Returns empty results silently. Fix: add policies immediately after enable, structure migrations as create→enable→add-policies atomically.

5. **Public Storage Buckets (CRITICAL)** — Videos/contracts accessible via URL guess. Fix: private buckets, signed URLs (15min TTL playback, 5min TTL download), public bucket for intentional assets only.

6. **Middleware DB Queries (CRITICAL)** — Edge Runtime cannot query Postgres. Fix: store role in JWT custom claim, middleware reads from JWT (no DB roundtrip), reserve DB checks for Server Components/Actions.

7. **Realtime Channel Leaks (CRITICAL)** — Subscriptions without cleanup accumulate, exhaust budget within days. Fix: cleanup in useEffect return, one channel per user session (singleton), verify dashboard channel count.

8. **PDF on Vercel (CRITICAL)** — Puppeteer/Chromium binary exceeds 50MB limit. Fix: use @react-pdf/renderer (pure Node.js), register fonts explicitly, test on Vercel staging.

9. **Over-Using 'use client' (PERFORMANCE)** — Kills SSR, increases bundle, leaks server credentials. Fix: default Server Component, only add 'use client' for event handlers/state/browser APIs; 80% should be Server Components.

10. **Approval as Booleans (DATA INTEGRITY)** — `is_approved`, `has_feedback`, `is_rejected` allow impossible states. Fix: single `status` enum column with state machine, immutable audit table for transitions.

11. **Realtime RLS Silent Block (SUBTLE)** — Postgres Changes filtered by subscriber's RLS SELECT policy, no error. Fix: test subscriptions as actual client user (not superuser), verify SELECT policy allows subscriber rows.

Recovery costs: Low (TUS config, Realtime cleanup), Medium (PDF switch, middleware role fix), High (RLS not enabled, approval booleans→state machine)

See: `.planning/research/PITFALLS.md`

---

## Implications for Roadmap

### Suggested Phase Structure

**Phase 1: Foundation & Authentication** (EP-01)
- Rationale: Auth + RLS + role system gate everything; must establish security patterns before any features
- Delivers: Supabase project, JWT role claims pattern, middleware refresh, RLS helpers, profiles table with policies, role-based access testing (all 4 roles)
- Avoids: Pitfalls 6 (middleware DB), 2 (auth.uid inline), 3 (no RLS)
- Research flags: None — well-documented Supabase patterns

**Phase 2: Core Shell & Client Management** (EP-02)
- Rationale: Internal workspace + CRM foundation; clients table is root entity for projects
- Delivers: (app) route group with sidebar + nav, clients table with RLS, CRUD forms (Gestor+Produtor), dashboard overview
- Uses: Zustand, shadcn/ui
- Avoids: Pitfalls 4 (RLS without policies), 5 (public buckets — not yet)
- Research flags: None — standard patterns

**Phase 3: Projects, Kanban & Production** (EP-04, EP-05)
- Rationale: Core workflow unit; TUS pattern is highest technical risk; uploads must work before approvals exist
- Delivers: Projects table, Kanban board (5 columns, drag-drop), task cards with checklists, large-file upload (signed URLs + TUS 6MB chunks + Uppy UI), deliverables table (version tracking, status enum), private storage buckets, asset library
- Uses: @dnd-kit/core, Uppy, Supabase Storage
- Avoids: Pitfalls 1 (TUS 6MB — test 3GB file), 5 (private buckets)
- Research flags: **NEEDS RESEARCH** — large file uploads highest risk. Staging validation: 2GB MP4 upload, resume on disconnect, mobile browser support.

**Phase 4: Client Portal & Approval Workflow** (EP-06)
- Rationale: Core value; build only after uploads bulletproof + version tracking solid. Clients onboard when projects exist.
- Delivers: (portal) route group, client invite flow (72h token email), approval view (video inline + photo lightbox), approve/request-changes with comment, feedback type checkboxes, version history (read-only prev versions), round counter, approval_rounds table (immutable), Realtime notifications, email on approval/rejection
- Uses: react-player, @react-medium-image-zoom, Supabase Realtime, Resend
- Avoids: Pitfalls 7 (channel leaks — test 2 sessions), 11 (RLS silent blocks — test as Cliente), 10 (state machine — verify reject→revise→resubmit)
- Research flags: **NEEDS RESEARCH** — approval state machine complex, must be correct before build. Plan should include detailed state diagram + edge case tests. Realtime channel lifecycle should be prototyped.

**Phase 5: Editorial Calendar & Scheduling** (EP-07)
- Rationale: Independent of approvals; can ship parallel to financial. Clients view planned content.
- Delivers: Posts table (project-linked, per-platform), monthly/weekly calendar view, client-visible (read-only), drag-reschedule, PDF export (monthly agenda)
- Uses: @fullcalendar/react 6.x, @react-pdf/renderer
- Avoids: Pitfall 8 (PDF fonts — register explicitly, test Vercel)
- Research flags: None — FullCalendar well-documented

**Phase 6: Financial & Receivables** (EP-08)
- Rationale: Independent; ships parallel to editorial. Tracks money owed + costs + commissions.
- Delivers: Financial records table (receivable/cost/commission), receivables per project, payment marking + immutable history, overdue alerts (D+1, D+7), cost tracking, freelancer commissions, budget vs actuals, monthly PDF report (branded with logo + metrics)
- Uses: @react-pdf/renderer, react-hook-form + Zod
- Avoids: Pitfalls 8 (PDF fonts), 2 (RLS performance — add indexes)
- Research flags: **Light research** — PDF branding (logo upload, color scheme per produtora) needs design validation

**Phase 7: Metrics & Reporting** (EP-09)
- Rationale: Depends on editorial calendar (posts have publish dates). Manual metrics entry + period comparison.
- Delivers: Metrics form (per post: reach/impressions/engagement), period comparison (this vs last month, variance %), monthly PDF report, dashboard KPIs (client portal + internal)
- Uses: @react-pdf/renderer
- Avoids: None new — follows Phase 6 patterns
- Research flags: None — standard form + reporting

### Phase Ordering Rationale

1. Auth → CRM → Projects is dependency chain (roles gate CRM; CRM gates projects)
2. Production (files) must precede Approvals (need something to approve)
3. Approval Portal is core value; ship only after uploads + versioning solid = MVP complete
4. Editorial + Financial ship in parallel (independent, both use @react-pdf/renderer)
5. Metrics comes last (augments editorial/financial data)

### Research Flags for Planning

- **Phase 3 (Large Files):** DEEP RESEARCH — TUS uploads are highest technical risk. Prototype with 2-4GB files in staging before committing to pattern.
- **Phase 4 (Approvals):** DEEP RESEARCH — State machine must be correct before implementation. Plan should include state diagram, edge case matrix, Realtime channel lifecycle prototype.
- **Phase 6 (Financial):** Light research — PDF report branding (logo/color scheme per produtora) needs design validation with customer.

**Standard patterns (skip research-phase):** Phases 1, 2, 5, 7 — well-documented patterns, no novel integration risks.

---

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | MEDIUM | Next.js 15 + Supabase production-proven. Cross-verified vs official docs. Choices (Tiptap, @dnd-kit, @react-pdf/renderer) are well-reasoned but generalized from global patterns; no Brazilian-specific validation. |
| Features | MEDIUM | Table stakes from Frame.io/Wipster/Planable. Differentiators (revision limits, feedback checkboxes, financial tracking) plausible for Brazilian agencies but unvalidated against real produtora workflows. MVP conservative (avoids scope creep). |
| Architecture | MEDIUM | Patterns documented in Supabase MakerKit + Next.js official. Combination (route groups + portal isolation + Realtime + @react-pdf/renderer) less common; patterns sound but implementation should be prototyped early. |
| Pitfalls | MEDIUM | 11 pitfalls from official Supabase docs + GitHub issues + community. TUS chunk size, RLS performance, channel leaks confirmed from multiple sources. Rare gotchas (RLS silent subscribe blocks) sourced from production postmortems. Prevention clear but requires implementation discipline. |

**Overall:** MEDIUM

### Gaps to Address

1. **Brazilian Workflows:** Research generalizes from global patterns. Real produtoras may have unique contract/invoice workflows (Nota Fiscal, tax implications, preferred tools). Mitigation: Customer interviews before Phase 6 financial features.

2. **Large File Performance at Scale:** TUS tested up to 5GB locally; no production data on mobile network reliability or Supabase CDN under heavy load (20+ concurrent). Mitigation: Load test Phase 3 before Phase 4.

3. **Approval State Machine Edge Cases:** Happy path documented; edge cases (client requests changes on already-resubmitted revision) not covered. Mitigation: Phase 4 planning includes state diagram + edge case matrix.

4. **Video Transcoding:** 5GB ProRes direct-served may have poor mobile playback. Solution (H.264 720p proxy + master) mentioned but not detailed. Mitigation: Phase 3 research includes video codec strategy + CDN validation.

5. **Concurrent Edits:** No conflict resolution if two creatives upload different versions simultaneously. Mitigation: Phase 3 defines versioning semantics (last-write-wins? auto-increment?).

6. **Realtime Scaling:** Assumes <50 internal + ~20 clients. Scaling to 500+ may need connection pooling, channel sharding, or external service. Mitigation: Document scaling path, defer to v2.

---

## Sources

**PRIMARY (official docs):** Supabase SSR Auth / RLS / Resumable Uploads / Custom Claims docs, Next.js App Router docs, shadcn/ui docs, @react-pdf/renderer npm

**SECONDARY (technical blogs):** MakerKit (RLS best practices, project structure), Supabase blog (Storage v3, Security 2025), Bryntum (FullCalendar), PkgPulse (dnd-kit vs react-beautiful-dnd), WorkOS (Next.js Auth 2026)

**TERTIARY (community):** Dev.to (PDF comparison), LiveBlocks (editors), GitHub issues/discussions (Supabase TUS/auth), Evercast/Krock.io (competitor features)

---

*Research synthesis completed: 2026-06-28*
*Confidence: MEDIUM*
*Ready for roadmap: YES*
