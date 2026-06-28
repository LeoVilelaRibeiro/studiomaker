# Feature Research

**Domain:** Content production management for social media agencies (video/photo)
**Researched:** 2026-06-28
**Confidence:** MEDIUM (cross-validated web sources — Frame.io, Wipster, Planable, Monday.com, Bonsai, HoneyBook product pages and comparison sites)

---

## Feature Landscape

### Table Stakes (Users Expect These)

Features users assume exist. Missing these = product feels incomplete.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Client registration with full profile (razão social, CNPJ, contato, redes) | Every agency CRM has this; missing = can't relate projects to paying clients | LOW | Validate CNPJ format; duplicate detection on CNPJ/email required |
| Project creation linked to client, with scope and deadlines | Core unit of work; every PM tool has it | LOW | Must support both one-off projects and recurring retainers |
| Kanban board with drag-and-drop cards | Standard for production teams since Trello popularized it; teams expect visual workflow | MEDIUM | 5 configurable columns covers most agency workflows |
| Task assignment with deadlines and notifications | Basic project delegation; missing = team has no accountability | LOW | In-app + email notifications expected |
| File upload for video and photo (large files) | Any production tool handles assets; without it, approvals are impossible | HIGH | Up to 5GB files (MP4/MOV/JPG/PNG/RAW/ProRes) — requires chunked/resumable upload + direct-to-storage pattern |
| Video player inline for review | Frame.io, Wipster both treat inline playback as baseline; clients won't download to review | MEDIUM | Must work on mobile browser — client portal is mobile-used |
| Photo zoom/lightbox for review | Same expectation as video player; standard since Behance/Dribbble established it | LOW | Simple lightbox with zoom controls sufficient |
| Version tracking (v1, v2…) with active version marked | Agencies and clients both need to know which version is current; confusion causes re-work | MEDIUM | Previous versions must be immutable/read-only; only current version editable |
| Content approval flow (Approve / Request Changes) | Core mechanic of every review tool (Frame.io, Wipster, Filestage); missing = defeats the purpose of a portal | MEDIUM | Comment required on rejection; checkboxes for feedback type (timing, cor, texto, áudio) are differentiating within this |
| Email notifications on approval/rejection | Agencies cannot miss client feedback; async notification is assumed | LOW | Summary email with feedback content, not just "something happened" |
| Client portal access via invite link | External clients never install software; magic link access is industry standard (Planable, Frame.io both support this) | MEDIUM | Token-based invite email; 72h expiry is a reasonable default |
| Project status dashboard for managers | Managers who can't see portfolio health are flying blind; every agency PM tool has this | MEDIUM | Status semáforo (green/yellow/red) on each project based on deadlines |
| Financial: receivables tracking (valor a receber por projeto) | Service agencies track money owed; missing = billing done elsewhere (Excel), defeats integration value | MEDIUM | Link to contract; mark-as-paid with immutable history |
| Financial: overdue payment alerts | Standard in HoneyBook and Bonsai; agencies lose money without follow-up automation | LOW | D+1 and D+7 reminders are the common pattern |
| Editorial calendar (monthly view, drag-to-reschedule) | Planable established this as the planning surface for social media; clients expect to see a calendar | MEDIUM | Per-platform filter (Instagram, TikTok, etc.) |
| Asset library per client (logo, paleta, trilha, fonte) | Brand consistency requires brand assets be findable; teams waste time hunting for the right logo | LOW | Search + inline preview; organized by type |
| Password reset via email | Universal authentication expectation | LOW | 1h expiry token |
| Role-based access control (Gestor, Produtor, Criativo, Cliente) | Multi-user systems require permissions; without roles, internal-only info leaks to clients | MEDIUM | RLS-backed; each role sees only its permitted modules |

---

### Differentiators (Competitive Advantage)

Features that set the product apart. Not required, but valued.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Revision round limit with cost-overrun alerts | Most tools don't enforce revision limits; agencies lose margin when rounds spiral. PRD has this at the gestão level (EP-06). Competitors like Monday don't surface revision economics. | MEDIUM | Alert at limit + automatic extra-cost registration; this directly maps to agency profitability protection |
| Feedback type checkboxes on rejection (timing, cor, texto, áudio) | Generic text comments lead to ambiguous feedback. Structured type tags accelerate iteration because creatives know where to focus. Frame.io has drawing tools but not categorical checkboxes. | LOW | Only 4-5 categories needed; simplicity is the win |
| Portal calendário editorial visível ao cliente | Most client portals show task lists or file grids, not a calendar. Clients who see their entire content plan feel more confident and reduce check-in requests. | MEDIUM | Monthly view + per-rede filter in the client portal |
| Gravações scheduling with conflict detection (agenda + equipamento) | Production teams juggle crews and cameras; conflict detection is not found in generic PM tools. Filmustage and dedicated shoot-management tools have it, but not within an all-in-one content platform. | HIGH | Conflict detection logic across people AND equipment resources |
| Roteiro (script) versioning with rich-text editor + PDF/DOCX export | Most tools store scripts as attached files with no inline editor. Version-controlled rich-text scripts reduce the "which Google Doc is final?" problem. | MEDIUM | Version diff not required for v1; just "current vs archived" |
| Branded PDF report export per client (métricas mensais com logo) | Standard PDF export exists everywhere; branded with produtora logo and client metrics is an agency deliverable, not just an internal report. | MEDIUM | Server-side rendering required; logo and color scheme configurable per produtora |
| Manual metrics entry (alcance, impressões, engajamento) + period comparison | Most agencies use spreadsheets for this; integrating it means the monthly client report is inside the same system. No social API dependency = simpler, v1-viable, still high-value. | LOW | Variance % highlighted between periods is a differentiator vs raw numbers |
| Freelancer commission tracking per project | Agency tools like Bonsai track team cost at a project level; few CMS tools cover freelancer cachê with consolidated reporting. | LOW | Per-project, per-freelancer entries; consolidated report is the value |
| Budget vs. actuals cost tracking with overage alerts | Bonsai has this for agencies broadly, but most content production tools don't. Agencies routinely undercharge because production costs weren't tracked. | MEDIUM | Category-based expense entry; alert threshold configurable |
| Production notes (rich-text, internal-only) per client | CRM context visible to team but not client avoids polluting the portal; simple but frequently missing in tools that share everything with clients. | LOW | RLS-enforced internal visibility |

---

### Anti-Features (Commonly Requested, Often Problematic)

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Real-time comment threads / live chat in portal | Teams want instant feedback; seems like it saves email | Adds WebSocket complexity; clients rarely chat in real-time with their agency — async is the actual workflow. Scope creep with low ROI for v1. | Async comments with email notification; notification arrives in seconds and async is the real pattern |
| Direct social media publishing API integration | "One platform to rule them all" — agencies want to publish from the same tool | Social API rules change constantly (Meta, TikTok rate limits, re-auth cycles); maintaining integrations is a full-time engineering burden. Out of scope in PRD. | Export calendar as PDF/XLSX for external scheduling; client sees planned content without publish automation |
| Multi-tenancy (platform for multiple produtoras) | Seems like growth path; investors love SaaS metrics | Different produtoras have different workflows, pricing, brand customization requirements. Supporting multi-tenancy from the start adds schema complexity, RLS overhead, and UX branching that slows down feature delivery. The product needs to prove value to one produtora first. | Single-tenant done right, then evaluate multi-tenancy as v2 milestone |
| AI-generated captions/content suggestions | "AI is everywhere"; clients will ask for it | Requires LLM integration, prompt engineering, moderation, and client expectation-setting about quality. The core value of StudioMaker is workflow and approval, not content generation. Adding AI before the core workflow is stable is the classic scope-creep trap. | Add as post-v1 enhancement once approval workflow is validated |
| Mobile native app (iOS/Android) | Clients and creatives use phones | Native app doubles the platform surface area and requires App Store review cycles. The PRD already decided: responsive web portal for clients; team uses desktop. | Responsive mobile web covers the client approval use case; invest in mobile-first CSS for the portal only |
| QuickBooks / Xero integration | Accountants want to sync | Integration maintenance burden without multi-tenancy or enterprise clients to justify it. Brazilian agencies use Nota Fiscal workflows that don't map cleanly to international accounting SaaS. | Manual export (CSV, PDF) covers the real need for v1; add integration when a client pays for it |
| Automatic best-time-to-post suggestions | Planable advertises this; feels smart | Requires social API read access or statistical modelling per account. Without API integration (out of scope), suggestions would be fabricated. | Manual scheduling by the produtor who knows the client's audience |
| In-app video encoding / transcoding | Useful for agency previews at low bandwidth | Complex infrastructure (FFmpeg workers, encoding queues); Supabase Storage serves the original file; browser can handle MP4/H.264 inline. ProRes files are only ever reviewed by the team on desktop anyway. | Serve original files; let browser decode MP4; ProRes viewed via download by internal team |
| Unlimited revision rounds (no cap) | "More flexibility for clients" | Agencies lose margin when revision rounds are unbounded. The whole business model of a produtora depends on scoped revisions. Offering unlimited rounds in the tool trains clients to expect unlimited rounds in the contract. | Enforce configurable limit (default 3); surface extra-cost registration when limit is hit |

---

## Feature Dependencies

```
Authentication + Roles (EP-01)
    └──requires──> Client Management (EP-02)
                       └──requires──> Projects (EP-04)
                                          └──requires──> Approvals Portal (EP-06)
                                          └──requires──> Assets / Uploads (EP-05)
                                                             └──requires──> Approvals Portal (EP-06)

Projects (EP-04)
    └──requires──> Editorial Calendar (EP-07)

Proposals/Contracts (EP-03)
    └──requires──> Client Management (EP-02)
    └──enhances──> Financial (EP-08)

Financial (EP-08)
    └──requires──> Projects (EP-04)
    └──requires──> Proposals/Contracts (EP-03)

Metrics/Reports (EP-09)
    └──requires──> Projects (EP-04)
    └──requires──> Editorial Calendar (EP-07)
    └──enhances──> Client Portal (EP-06)

Revision Limit Enforcement
    └──requires──> Approvals (EP-06)
    └──enhances──> Financial (EP-08) [extra cost registration]

Gravação Scheduling
    └──requires──> Projects (EP-04)
    └──requires──> Asset Library (EP-05)
```

### Dependency Notes

- **Auth requires everything:** RLS policies must be in place before any feature stores or queries data — this is the hardest phase to get wrong and the most expensive to fix later.
- **Approvals require Assets/Uploads:** The approval portal is useless without files to approve. File upload (including large-file handling) must be solid before approval UX is built.
- **Financial requires Projects AND Contracts:** Revenue tracking maps to project deliverables and contract values; orphaned financial records are a data integrity problem.
- **Metrics requires Editorial Calendar:** Monthly reports reference what was published when; without calendar data, metrics have no context.
- **Revision limit enhances Financial:** The business rule (extra cost when limit exceeded) is a financial concern implemented inside the approval module — these two modules are coupled.

---

## MVP Definition

### Launch With (v1)

Minimum viable product — what's needed for the produtora to replace WhatsApp + Planilhas.

- [x] Authentication + 4 roles (Gestor, Produtor, Criativo, Cliente) — gates everything
- [x] Client CRM (cadastro, histórico, notas internas) — foundation for all projects
- [x] Project + Kanban (criação, cards arrastáveis, tarefas com checklist) — replaces Trello/Excel
- [x] Large-file upload (até 5GB, tipos de produção) — prerequisite for approvals
- [x] Content approval portal (video player + photo zoom, aprovar/ajustar com comentário) — core value proposition
- [x] Version tracking per delivery (v1, v2, versão ativa) — prevents "wrong version" confusion
- [x] Client portal with invite link — eliminates WhatsApp approval cycles
- [x] Editorial calendar (mensal, drag-to-reschedule, filtro por rede) — replaces Google Sheets calendar
- [x] Financial: receivables + payment marking + overdue alerts — replaces financial spreadsheet
- [x] Email notifications for approvals and overdue payments — async workflow completion

### Add After Validation (v1.x)

- [ ] Proposals and contracts with PDF preview and client acceptance — high value, but agencies can use existing contracts for v1
- [ ] Metrics manual entry + monthly PDF report — needed for client reporting; add once approval workflow is stable
- [ ] Asset library per client (logo, paleta, trilha, fonte) — reduces "where is the logo?" friction; add once uploads are validated
- [ ] Revision round limit with cost-overrun alerts — protects margin; add once clients are using approvals
- [ ] Freelancer commission tracking — useful but not blocking production

### Future Consideration (v2+)

- [ ] Gravação scheduling with conflict detection — high complexity; valuable for larger production teams
- [ ] Roteiro rich-text editor with versioning — useful but Google Docs works as a stopgap
- [ ] Budget vs. actuals cost tracking — Bonsai covers this adequately until the system has enough financial history
- [ ] Social media API integration — only after core workflow is validated and agency is willing to pay for the complexity

---

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Auth + roles + RLS | HIGH | MEDIUM | P1 |
| Client CRM | HIGH | LOW | P1 |
| Project + Kanban | HIGH | MEDIUM | P1 |
| Large-file upload (5GB) | HIGH | HIGH | P1 |
| Content approval portal (video/photo) | HIGH | MEDIUM | P1 |
| Version tracking | HIGH | MEDIUM | P1 |
| Client portal (invite link) | HIGH | MEDIUM | P1 |
| Editorial calendar | HIGH | MEDIUM | P1 |
| Financial receivables + alerts | HIGH | MEDIUM | P1 |
| Email notifications | HIGH | LOW | P1 |
| Proposals + contracts | HIGH | MEDIUM | P2 |
| Metrics + branded PDF report | HIGH | MEDIUM | P2 |
| Asset library (DAM) | MEDIUM | LOW | P2 |
| Revision limit + cost tracking | MEDIUM | LOW | P2 |
| Freelancer commission tracking | MEDIUM | LOW | P2 |
| Gravação scheduling + conflict detection | MEDIUM | HIGH | P3 |
| Roteiro versioning | LOW | MEDIUM | P3 |
| Budget vs. actuals | MEDIUM | MEDIUM | P3 |

**Priority key:**
- P1: Must have for launch (replaces WhatsApp + planilhas)
- P2: Should have, add after core is validated
- P3: Nice to have, future consideration

---

## Competitor Feature Analysis

| Feature | Frame.io / Wipster | Monday.com / ClickUp | Planable | StudioMaker Approach |
|---------|--------------------|----------------------|----------|----------------------|
| Video review inline | Yes — core feature; time-coded comments, drawing on frame | Partial — basic proofing, not frame-accurate | No (scheduling, not review) | Yes — inline player with mobile support; approva/ajusta with comment |
| Photo review | Basic | Limited | No | Yes — lightbox with zoom |
| Approval workflow (approve/reject) | Yes | Basic | Yes — post-level | Yes — per delivery, with feedback type checkboxes |
| Version tracking | Yes (Frame.io deep versioning) | File attachments, not first-class | No | Yes — v1/v2/vN with active flag; previous versions immutable |
| Client portal (external access) | Yes — share links | Guest access | Yes — approval links | Yes — invite email + magic link, 72h expiry |
| Revision round limits | No | No | No | Yes — configurable limit with cost registration (differentiator) |
| Editorial calendar | No | Via integrations | Yes — core feature | Yes — monthly view with drag/drop and per-platform filter |
| Financial tracking | No | Basic (time tracking, not invoicing) | No | Yes — receivables, costs, commissions, overdue alerts |
| CRM (client management) | No | Yes (basic contacts) | No | Yes — full client profile, notes, activity history |
| Asset library (brand assets) | Yes — storage-focused | File storage only | No | Yes — per-client library with inline preview |
| Branded reports | No | Basic export | No | Yes — PDF with produtora logo (v1.x) |
| Freelancer/commission tracking | No | No | No | Yes (v1.x) — differentiator for Brazilian agencies |

---

## Sources

- [Wipster vs Frame.io comparison — krock.io](https://krock.io/blog/wipster-vs-frame/)
- [Frame.io vs Wipster vs Filestage — evercast.us](https://www.evercast.us/blog/frameio-vs-wipster-vs-filestage)
- [Creative agency PM software — monday.com blog](https://monday.com/blog/project-management/creative-agency-project-management-software/)
- [ClickUp vs Asana for agencies — manyrequests.com](https://www.manyrequests.com/blog/clickup-vs-asana)
- [Social media approval workflow — hootsuite.com](https://blog.hootsuite.com/social-media-approval-workflow/)
- [Social media approval process for agencies — planable.io](https://planable.io/blog/social-media-approval-process/)
- [Content approval types — sprinklr.com](https://www.sprinklr.com/blog/social-media-approval-workflow/)
- [Client portals for marketing agencies — moxo.com](https://www.moxo.com/blog/best-client-portals-for-marketing-agencies/)
- [Client portal features — knack.com](https://www.knack.com/blog/client-portals-for-marketing-agencies/)
- [Social media calendar tools — planable.io](https://planable.io/blog/social-media-calendar/)
- [Bonsai vs HoneyBook for agencies — manyrequests.com](https://www.manyrequests.com/blog/bonsai-vs-honeybook)
- [Agency billing software — assembly.com](https://assembly.com/blog/agency-billing-software)
- [Creative approval process pitfalls — cloudcampaign.com](https://www.cloudcampaign.com/smm-tips/creative-approval-process)
- [DAM for creative agencies — mediavalet.com](https://www.mediavalet.com/solutions/digital-asset-management-for-agencies)

---

*Feature research for: StudioMaker — Sistema de Gerenciamento de Produtora de Conteúdo*
*Researched: 2026-06-28*
*Confidence: MEDIUM — cross-validated across 7 independent web sources; no Brazilian-market-specific data found (generalized from global agency patterns)*
