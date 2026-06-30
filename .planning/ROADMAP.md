# Roadmap: StudioMaker — Sistema de Gerenciamento de Produtora

## Overview

StudioMaker delivers a single internal platform for content production agencies, built as vertical MVP slices where each phase ships an end-to-end user capability. The journey starts by establishing role-based security at the database layer (the foundation everything depends on), then builds the CRM that roots all downstream work. The largest and riskiest phase (projects, Kanban, and large-file production uploads) precedes the system's core value: the client approval portal. After the approval workflow is solid, proposals/contracts and the editorial calendar give the commercial and publishing layers, the financial module tracks money in and out, and metrics/reporting closes the loop with branded client reports. Every phase is buildable, verifiable, and useful on its own.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [ ] **Phase 1: Auth & Foundation** - Role-based access, RLS security baseline, and four-profile login
- [ ] **Phase 2: Core Shell & CRM** - Internal workspace shell with full client management
- [ ] **Phase 3: Projects, Kanban & Production** - Project workflow, Kanban board, large-file uploads, version tracking
- [ ] **Phase 4: Client Portal & Approvals** - Client portal with inline review and approve/request-changes workflow
- [ ] **Phase 5: Proposals, Contracts & Editorial Calendar** - Proposal-to-contract flow with PDF aceite and editorial calendar
- [ ] **Phase 6: Financial Module** - Receivables, payments, costs, commissions, and overdue alerts
- [ ] **Phase 7: Metrics & Reports** - Manual metrics entry, period comparison, and branded client reports

## Phase Details

### Phase 1: Auth & Foundation
**Goal:** Every user type can securely log in and reach only what their role permits, on a database that enforces access at the row level
**Mode:** mvp
**Depends on**: Nothing (first phase)
**Requirements**: AUTH-01, AUTH-02, AUTH-03, AUTH-04
**Success Criteria** (what must be TRUE):
  1. Gestor can create a team account with a role (Gestor, Produtor, Criativo) and the invitee activates it via an emailed link
  2. A Cliente can accept an emailed 72h invite, set a first-access password, and land in a portal restricted to their own data
  3. Any user can reset a forgotten password via an emailed link that expires in 1h and receives a confirmation email after the change
  4. Gestor can deactivate a collaborator so they can no longer log in while their history is preserved, and reactivate them later
**Plans**: 4 plans
- [ ] 01-01-PLAN.md — Walking Skeleton: bootstrap Next.js 15 + Supabase, auth migration (RLS + hook), login -> role redirect (AUTH-01)
- [ ] 01-02-PLAN.md — Team invite slice + /configuracoes/usuarios user management table (AUTH-01)
- [ ] 01-03-PLAN.md — Client 72h invite, 3-step first access, /portal/login + portal landing (AUTH-02)
- [ ] 01-04-PLAN.md — Password reset (1h link + confirmation) and deactivation/reactivation (AUTH-03, AUTH-04)

### Phase 2: Core Shell & CRM
**Goal:** The internal team can navigate a working app shell and fully manage the client roster that all projects depend on
**Mode:** mvp
**Depends on**: Phase 1
**Requirements**: CRM-01, CRM-02, CRM-03, CRM-04, CRM-05
**Success Criteria** (what must be TRUE):
  1. Gestor can register a client (razão social, CNPJ/CPF, contato, redes, segmento) and is blocked from creating duplicates by CNPJ or e-mail
  2. Produtor can open a client and see the complete project history as a timeline filtered by period, with direct links to each project
  3. Gestor can write rich-text internal notes on a client that only the internal team can see, with an edit history
  4. Gestor can attach one or more personas/público-alvo to a client for use in project briefings
  5. Gestor can view an active-clients panel with sortable/filterable cards and an inactivity indicator for clients idle over 30 days
**Plans**: TBD
**UI hint**: yes

### Phase 3: Projects, Kanban & Production
**Goal:** The team can run a project end-to-end — from creation through a Kanban board, task assignment, scripts, large raw-file uploads, and versioned edits — producing deliverables ready to be approved
**Mode:** mvp
**Depends on**: Phase 2
**Requirements**: PROJ-01, PROJ-02, PROJ-03, PROJ-04, PROJ-05, PROJ-06, PROJ-07, PROD-01, PROD-02, PROD-03, PROD-04, PROD-05
**Success Criteria** (what must be TRUE):
  1. Produtor can create a project linked to a client with scope, deliverables, deadline, and responsible, and the team is notified
  2. Team members can move cards across the 5-column production Kanban via drag-and-drop, with per-stage status
  3. Produtor can assign a task (responsável, prazo, descrição, checklist) and the assignee receives an in-app and email notification; Criativo sees a personal task view sortable by deadline/priority
  4. Criativo can upload raw files up to 5GB (MP4/MOV/JPG/PNG/RAW/ProRes) tied to a deliverable, register edit versions (v1, v2…) where the active version is badged and previous versions are immutable
  5. Produtor can manage a searchable client asset library with inline preview, track a monthly editorial calendar with drag-reschedule, view a project dashboard with risk semáforo, and log shoot schedules with conflict detection
**Plans**: TBD
**UI hint**: yes

### Phase 4: Client Portal & Approvals
**Goal:** Clients can review deliverables in their portal and approve or request changes, replacing the WhatsApp approval cycle with tracked, versioned feedback — the system's core value
**Mode:** mvp
**Depends on**: Phase 3
**Requirements**: APROV-01, APROV-02, APROV-03, APROV-04, APROV-05, APROV-06
**Success Criteria** (what must be TRUE):
  1. Produtor can send a deliverable for approval with a deadline; status becomes "Aguardando aprovação" and the client is notified by email and in the portal
  2. Cliente can view a video (inline player) or photo (zoom) in the portal on mobile, then approve or request changes with a mandatory comment and type checkboxes (timing, cor, texto, áudio)
  3. Produtor receives in-app and email notification with a feedback summary when the client responds, and deliverable status updates automatically
  4. Cliente can see all their projects with a progress bar and deliverables grouped by status (pendentes, aprovadas, concluídas)
  5. Gestor can set a per-project revision-round limit; reaching it alerts the client and team and logs extra rounds as additional cost
**Plans**: TBD
**UI hint**: yes

### Phase 5: Proposals, Contracts & Editorial Calendar
**Goal:** Gestor can take a client from proposal through signed contract with PDF aceite, and the team can plan and publish the editorial calendar that clients also see
**Mode:** mvp
**Depends on**: Phase 4
**Requirements**: CONTR-01, CONTR-02, CONTR-03, CONTR-04, CONTR-05, ENT-01, ENT-02, ENT-03, ENT-04
**Success Criteria** (what must be TRUE):
  1. Gestor can create a proposal from a service-type template with PDF preview, send it to the client, and the client can accept/refuse/comment from the portal with notification back to the Gestor
  2. Cliente acceptance is recorded with date/time/IP, auto-generates a PDF, and emails confirmation to both parties
  3. Gestor can register recurring contracts with vencimento alerts (30 and 7 days) and generate sequentially-numbered aditivos that reuse the same aceite flow
  4. Produtor can register a final post (rede, formato, legenda, hashtags, data/hora) linked to an approved deliverable, with per-platform preview
  5. Cliente can view the monthly editorial calendar in the portal filtered by rede social, Produtor can export it to PDF/XLSX with the produtora logo, and receives a 48h alert before a scheduled post lacking a confirmed final file
**Plans**: TBD
**UI hint**: yes

### Phase 6: Financial Module
**Goal:** Gestor can track all money owed and spent — receivables, payments, production costs, freelancer commissions — with overdue alerts and a monthly KPI dashboard
**Mode:** mvp
**Depends on**: Phase 5
**Requirements**: FIN-01, FIN-02, FIN-03, FIN-04, FIN-05, FIN-06
**Success Criteria** (what must be TRUE):
  1. Gestor can register receivables per project/mensalidade linked to a contract with status (pendente/pago/atrasado), and the record becomes immutable after payment
  2. Gestor can mark a payment as received with method (PIX, boleto, TED, cartão) and date, preserving an immutable history
  3. Gestor can record production costs by category with budget-overrun alerts, and register freelancer commissions/cachês with a consolidated period report
  4. Gestor receives in-app and email overdue alerts at D+1 and D+7, sees an inadimplentes badge in the Financeiro menu, and can export the report
  5. Gestor can open a monthly financial panel with KPIs (receita prevista, recebida, custos, margem) and a 6-month chart filtered by month and client
**Plans**: TBD
**UI hint**: yes

### Phase 7: Metrics & Reports
**Goal:** Produtor can log per-post performance and Gestor can turn it into branded client reports and period comparisons, while clients see a monthly summary in their portal
**Mode:** mvp
**Depends on**: Phase 6
**Requirements**: MET-01, MET-02, MET-03, MET-04
**Success Criteria** (what must be TRUE):
  1. Produtor can record per-post metrics (alcance, impressões, curtidas, comentários, compartilhamentos, cliques) with a capture date linked to the post
  2. Gestor can generate a monthly per-client results report as a PDF with evolution charts and the produtora logo
  3. Cliente can view a monthly metrics summary in the portal (alcance total, engajamento, top post)
  4. Gestor can compare metrics between two periods for the same client with percentage variation highlighted and export for presentation
**Plans**: TBD
**UI hint**: yes

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4 → 5 → 6 → 7

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Auth & Foundation | 0/4 | Not started | - |
| 2. Core Shell & CRM | 0/TBD | Not started | - |
| 3. Projects, Kanban & Production | 0/TBD | Not started | - |
| 4. Client Portal & Approvals | 0/TBD | Not started | - |
| 5. Proposals, Contracts & Editorial Calendar | 0/TBD | Not started | - |
| 6. Financial Module | 0/TBD | Not started | - |
| 7. Metrics & Reports | 0/TBD | Not started | - |
