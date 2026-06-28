# Stack Research

**Domain:** Content production management SaaS (video/photo for social media agencies)
**Researched:** 2026-06-28
**Confidence:** MEDIUM (cross-verified against official docs for Supabase and Next.js; community sources for library choices)

---

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Next.js | 15.x (App Router) | Full-stack React framework | App Router + React Server Components + Server Actions eliminate separate API layer for CRUD-heavy flows. Built-in image optimization for photo preview. Vercel deployment with zero config. |
| Supabase | latest (JS SDK 2.x) | Postgres + Auth + Storage + Realtime | Managed Postgres with Auth, RLS, Storage (TUS resumable) and Realtime WebSockets in one platform. Eliminates separate auth service, file storage, and push infra. Free tier sufficient for MVP. |
| TypeScript | 5.x | Type safety across stack | Required for Supabase type generation (`supabase gen types typescript`), RHF + Zod integration, and catching schema drift between DB and UI at compile time. |
| Tailwind CSS | 4.x | Utility-first styling | Tailwind v4 ships with CSS-native token system. StudioMaker Design System tokens map directly to Tailwind config values without bridging layers. |
| shadcn/ui | latest (CLI-based) | Accessible component primitives | Headless Radix UI components styled with Tailwind — copy-owned, not a black-box dependency. Full Tailwind v4 + React 19 support as of 2025. Accessible by default (keyboard nav, ARIA). |

### Auth & Roles

| Library | Version | Purpose | Why |
|---------|---------|---------|-----|
| @supabase/ssr | latest | SSR-safe Supabase client for Next.js | Official replacement for deprecated auth-helpers. Handles cookie-based token refresh via middleware. Required for Server Components. |
| @supabase/supabase-js | 2.x | Supabase client (DB, Storage, Realtime) | Paired with @supabase/ssr for client-side usage. |

**Auth pattern for 4 roles (Gestor, Produtor, Criativo, Cliente):**
Store role in a `profiles` table + embed via **Custom Access Token Hook** (Postgres function) into JWT `user_role` claim. RLS policies read `(auth.jwt() -> 'user_role')::text`. Never store role in `user_metadata` — users can modify it. Store in `app_metadata` or a locked DB table.

### File Uploads (up to 5 GB)

| Library | Version | Purpose | Why |
|---------|---------|---------|-----|
| Uppy | 4.x | Upload UI with drag-drop + progress | Official TUS client with React components. Supports chunked resumable uploads via @uppy/tus. Works with Supabase Storage TUS endpoint directly. |
| @uppy/tus | 4.x | TUS protocol adapter for Uppy | Wraps tus-js-client. 6 MB chunks, auto-resume on network failure. Supabase Storage TUS endpoint: `https://{project}.storage.supabase.co/storage/v1/upload/resumable` |

**Upload strategy:** Use TUS for all files > 6 MB (all video uploads). For photos < 6 MB standard upload is acceptable but TUS is safer for mobile. Upload directly to Supabase Storage using a **signed upload URL** issued by a Server Action — never expose service_role key to browser.

### PDF Generation

| Library | Version | Purpose | Why |
|---------|---------|---------|-----|
| @react-pdf/renderer | 4.x (currently 4.5.1) | Server-side PDF generation | Works on both server and client. React 19 compatible since v4.1.0. No headless browser required — zero cold-start risk on Vercel serverless. Handles proposals, contracts, reports, editorial calendar exports. |

**Decision:** Use @react-pdf/renderer over Puppeteer/Playwright. Puppeteer requires a headless Chromium binary that exceeds Vercel's 50 MB Lambda limit and causes cold-start timeouts. @react-pdf/renderer runs pure Node.js. Tradeoff: cannot pixel-perfectly match CSS-rendered HTML, but for document-style PDFs (proposals, contracts, reports) the layout primitives are sufficient.

**Caveat for Next.js App Router:** Add to `next.config.ts`:
```
serverExternalPackages: ['@react-pdf/renderer']
```
And ensure PDF generation routes are `'use server'` or Route Handlers — do NOT import in Client Components.

### Rich-Text Editor (Scripts & Notes)

| Library | Version | Purpose | Why |
|---------|---------|---------|-----|
| Tiptap | 2.x | Embeddable rich-text editor | Built on ProseMirror. Best-in-class React integration. Extensive extension ecosystem (mentions, images, collaborative). Used by Linear, Loom, Vercel docs. Lower learning curve than Lexical for CMS/docs use cases. |
| @tiptap/starter-kit | 2.x | Bundled set of Tiptap extensions | Includes Bold, Italic, Lists, Headings, Code, BlockQuote — covers all script/notes requirements without per-extension wiring. |

**Why not Lexical:** Lexical (Meta) has better performance for social/messaging surfaces, but Tiptap's extension ecosystem and ProseMirror stability make it the right fit for a document-editing context (scripts, proposals, internal notes). Lexical's API surface is more complex for teams unfamiliar with ProseMirror.

### Kanban Board

| Library | Version | Purpose | Why |
|---------|---------|---------|-----|
| @dnd-kit/core | 6.x | Drag-and-drop primitives | The community standard as of 2025 (2.8M weekly downloads). Headless, accessible (keyboard + screen reader), modular collision detection. Supports multi-container drag (column-to-column). |
| @dnd-kit/sortable | 6.x | Sortable lists/grids on top of dnd-kit | Provides useSortable hook for card ordering within a column. |
| @dnd-kit/utilities | 6.x | CSS transform helpers | Required for smooth animation during drag. |

**Why not react-beautiful-dnd:** Officially deprecated by Atlassian in 2022. No React 19 compatibility guarantee. No active maintenance.

### Calendar (Editorial)

| Library | Version | Purpose | Why |
|---------|---------|---------|-----|
| @fullcalendar/react | 6.x | Monthly/weekly calendar with drag-drop | Full-featured out of the box: drag-and-drop rescheduling, month/week/day views, event creation. No addon required unlike react-big-calendar which needs manual DnD wiring. Commercial license only for premium features (resource timelines), but basic calendar is MIT. |
| @fullcalendar/daygrid | 6.x | Month grid view plugin | Required for the editorial calendar monthly view. |
| @fullcalendar/interaction | 6.x | Drag-drop and event click interaction | Enables drag-and-drop rescheduling of posts. |

**Why not react-big-calendar:** DnD is an addon requiring manual event-movement implementation. Documentation is Storybook-only with poor searchability. FullCalendar provides the same views with better DX and built-in DnD.

### Video Player (Approval Portal)

| Library | Version | Purpose | Why |
|---------|---------|---------|-----|
| react-player | 2.x | Video playback from file URL | Plays MP4/MOV directly from Supabase Storage signed URLs. 1.3M weekly downloads, works with plain file paths. No external CDN or transcoding required. Supports playback speed, seeking, fullscreen. |

**Why not Video.js:** Video.js is optimized for streaming platforms with HLS/DASH adaptive bitrate. For a simple approval portal playing MP4/MOV from signed URLs, react-player's simpler API is appropriate. Video.js requires more configuration to work headlessly in React without its own stylesheet.

**Note on large video files (5 GB):** Supabase Storage serves files directly. For mobile clients viewing 5 GB files, ensure Supabase Storage CDN is enabled (Supabase Pro plan). Without CDN, initial load time will be unacceptable. Consider recommending compressed proxy versions for review (e.g., H.264 720p alongside ProRes master) — flag as Phase research item.

### Notifications

| Library | Version | Purpose | Why |
|---------|---------|---------|-----|
| Supabase Realtime | (built-in) | In-app real-time notifications | Subscribe to INSERT on `notifications` table via WebSocket. No additional infra. Handles the "task assigned" and "approval received" in-app alerts. |
| Resend | 3.x | Transactional email delivery | Built by the React Email team. Clean HTTP API, generous free tier (3000 emails/month). Native React component email templates via react-email. |
| react-email | 3.x | Email template system | Write email templates in JSX, render server-side to HTML. Used with Resend. Previews in browser during development. |

**Notification architecture:** Write to a `notifications` table via Server Action, which triggers Supabase Realtime for the in-app bell icon. Email is sent in the same Server Action via Resend API. Do NOT use Supabase Edge Functions for email in v1 — adds complexity; direct Resend call from Server Action is sufficient at single-tenant scale.

### Forms & Validation

| Library | Version | Purpose | Why |
|---------|---------|---------|-----|
| react-hook-form | 7.x | Form state management | Uncontrolled form pattern, minimal re-renders, works with Zod resolver. Standard for Next.js + shadcn/ui forms. |
| zod | 3.x | Schema validation | Type-safe validation shared between client forms and Server Actions. Single source of truth for field constraints. |
| @hookform/resolvers | 3.x | Zod adapter for RHF | Bridges Zod schemas to RHF's resolver interface. |

### State Management

| Library | Version | Purpose | Why |
|---------|---------|---------|-----|
| Zustand | 5.x | Client-side global state | Minimal API, excellent Next.js App Router documentation. Used for UI state that spans multiple components (Kanban board state, notification badge count, modal stack). Avoid for server state — use Server Components + React Query instead. |
| @tanstack/react-query | 5.x | Server state and data fetching | Manages cache invalidation, background refetch, and optimistic updates for client-side data fetching (where Server Components can't be used — e.g., inside Kanban board interactions). |

### Dev Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| Supabase CLI | Local dev, migrations, type generation | `supabase gen types typescript` keeps DB types in sync. Run migrations via `supabase db push`. |
| Drizzle ORM (optional) | Type-safe SQL queries in Server Actions | Consider if direct Supabase JS client becomes verbose. Not required for MVP since Supabase client + RLS handles most access patterns. |
| next-safe-action | Type-safe Server Actions with Zod | Validates input/output of Server Actions, provides error handling ergonomics. Pairs with react-hook-form. |

---

## Installation

```bash
# Core framework
npx create-next-app@latest studiomaker --typescript --tailwind --app --src-dir

# Supabase
npm install @supabase/supabase-js @supabase/ssr

# Auth / forms
npm install react-hook-form zod @hookform/resolvers

# UI components (shadcn CLI installs per-component)
npx shadcn@latest init

# Drag-and-drop (Kanban)
npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities

# Calendar
npm install @fullcalendar/react @fullcalendar/daygrid @fullcalendar/interaction

# File upload
npm install uppy @uppy/tus @uppy/react @uppy/dashboard @uppy/drag-drop

# PDF generation
npm install @react-pdf/renderer

# Rich text editor
npm install @tiptap/react @tiptap/pm @tiptap/starter-kit

# Video player
npm install react-player

# Email
npm install resend react-email @react-email/components

# State management
npm install zustand @tanstack/react-query

# Server Actions
npm install next-safe-action
```

---

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| @react-pdf/renderer | Puppeteer/Playwright | Only if pixel-perfect HTML-to-PDF fidelity is mandatory and you have a Docker-based deployment (not Vercel serverless) |
| Tiptap | Lexical (Meta) | High-scale social comment boxes or React Native — not this project |
| @dnd-kit/core | Pragmatic DnD (Atlassian) | Atlassian-ecosystem apps only; smaller ecosystem than dnd-kit |
| FullCalendar | react-big-calendar | Only if FullCalendar's MIT licence scope is restrictive and you want full control over DnD code |
| react-player | Video.js | HLS/DASH adaptive streaming (live streaming, large streaming platforms) |
| Resend | Nodemailer + SMTP | Self-hosted mail servers; bring-your-own SMTP provider |
| Zustand | Jotai | Complex fine-grained derived state with many independent atoms |
| @tanstack/react-query | SWR | SWR is simpler but lacks mutation/optimistic update ergonomics needed for Kanban |

---

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| react-beautiful-dnd | Deprecated by Atlassian in 2022. No React 19 support. Zero maintenance. | @dnd-kit/core |
| Puppeteer/Playwright for PDF in serverless | Binary > 50MB Lambda limit; cold-start timeouts on Vercel. | @react-pdf/renderer |
| Supabase `auth-helpers` (`@supabase/auth-helpers-nextjs`) | Officially deprecated. All fixes land in @supabase/ssr only. | @supabase/ssr |
| `getSession()` for route protection | Returns from cookie, can be spoofed. Use `getUser()` which validates with Supabase servers. | supabase.auth.getUser() |
| user_metadata for roles | Users can modify their own user_metadata via the Supabase client. | app_metadata via Custom Access Token Hook |
| Quill | Unmaintained (last release 2022), known XSS vulnerabilities in older versions, no ProseMirror stability. | Tiptap |
| Redux Toolkit | Massive boilerplate for a single-tenant CRUD app. No advantage over Zustand at this scale. | Zustand |
| CKEditor 5 (commercial) | License costs for commercial use. Complex integration. | Tiptap (MIT) |

---

## Stack Patterns by Variant

**For route protection (all four roles):**
- Use middleware.ts with @supabase/ssr to refresh tokens
- Read `user_role` from JWT in every Server Component via `supabase.auth.getUser()` + check custom claim
- Do NOT gate access only in middleware (CVE-2025-29927 bypass via `x-middleware-subrequest` header)
- Add RLS policies as the final security layer — they protect even if app-level checks fail

**For Client Portal (Cliente role only):**
- Separate route group `/portal/(cliente)` with its own layout
- Middleware redirects non-Client roles away from `/portal`
- All Supabase queries in portal routes are scoped by RLS `user_role = 'cliente'` + `client_id = auth.uid()`

**For large file uploads:**
- Server Action generates signed upload URL via `supabase.storage.from('bucket').createSignedUploadUrl()`
- Browser uploads directly to Supabase Storage TUS endpoint using Uppy — no file bytes pass through Next.js server
- After upload, Server Action records asset metadata in DB

**For PDF generation on Vercel:**
- Generate in a Next.js Route Handler (`app/api/pdf/route.ts`) using `renderToBuffer()` from @react-pdf/renderer
- Return as `application/pdf` response or upload to Supabase Storage and return signed URL
- Add `serverExternalPackages: ['@react-pdf/renderer']` to next.config.ts

---

## Version Compatibility

| Package | Compatible With | Notes |
|---------|-----------------|-------|
| @react-pdf/renderer 4.x | React 19, Next.js 15 | React 19 support added in v4.1.0. Add to serverExternalPackages in next.config.ts |
| @fullcalendar/react 6.x | React 18/19, Next.js 15 | Requires `'use client'` wrapper — FullCalendar does not support RSC |
| Uppy 4.x | React 18/19, Next.js 15 | @uppy/react components require `'use client'` |
| Tiptap 2.x | React 18/19, Next.js 15 | Editor instance must be in a Client Component |
| react-player 2.x | React 18/19, Next.js 15 | Client Component only. Dynamic import with `ssr: false` recommended |
| @dnd-kit/core 6.x | React 18/19, Next.js 15 | All DnD hooks require `'use client'` |
| Zustand 5.x | React 18/19, Next.js 15 | Use `createStore` pattern for App Router — avoid module-level singletons that persist between requests |

---

## Sources

- [Supabase SSR Next.js Guide](https://supabase.com/docs/guides/auth/server-side/nextjs) — middleware pattern, getUser() requirement — MEDIUM confidence (official docs)
- [Supabase Custom Claims RBAC](https://supabase.com/docs/guides/api/custom-claims-and-role-based-access-control-rbac) — RBAC with JWT hook pattern — MEDIUM confidence (official docs)
- [Supabase Storage Resumable Uploads](https://supabase.com/docs/guides/storage/uploads/resumable-uploads) — TUS endpoint, 6MB chunk size — MEDIUM confidence (official docs)
- [Supabase Storage v3 Blog Post](https://supabase.com/blog/storage-v3-resumable-uploads) — 50GB max on Pro plan — MEDIUM confidence (official blog)
- [dnd-kit vs react-beautiful-dnd 2026 comparison](https://www.pkgpulse.com/guides/dnd-kit-vs-react-beautiful-dnd-vs-pragmatic-drag-drop-2026) — deprecation, download counts — LOW confidence (community)
- [FullCalendar vs react-big-calendar comparison](https://bryntum.com/blog/react-fullcalendar-vs-big-calendar/) — DnD comparison — LOW confidence (vendor blog, potential bias)
- [PDF generation in Next.js comparison](https://dev.to/iurii_rogulia/pdf-generation-on-the-server-puppeteer-vs-react-pdfrenderer-a-production-comparison-44cg) — Puppeteer vs @react-pdf/renderer — LOW confidence (community)
- [Tiptap vs Lexical 2025](https://liveblocks.io/blog/which-rich-text-editor-framework-should-you-choose-in-2025) — editor comparison — LOW confidence (community)
- [Supabase Security Retro 2025](https://supabase.com/blog/supabase-security-2025-retro) — RLS defaults, Event Triggers — MEDIUM confidence (official blog)
- [Next.js Auth Guide 2026 WorkOS](https://workos.com/blog/nextjs-app-router-authentication-guide-2026) — CVE-2025-29927 middleware bypass — MEDIUM confidence (reputable auth vendor)
- [@react-pdf/renderer npm](https://www.npmjs.com/package/@react-pdf/renderer) — current version 4.5.1 — MEDIUM confidence (npm registry)

---

*Stack research for: StudioMaker — Sistema de Gerenciamento de Produtora*
*Researched: 2026-06-28*
