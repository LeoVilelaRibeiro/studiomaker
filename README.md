# StudioMaker

Sistema de gerenciamento interno para produtoras de conteúdo (vídeo e foto para redes sociais). Substitui o fluxo disperso em WhatsApp, planilhas e e-mail por uma plataforma web centralizada com quatro perfis de acesso e portal dedicado ao cliente.

## O que o sistema faz

- **CRM de clientes** — cadastro com CNPJ, redes sociais, personas e histórico de projetos
- **Gestão de projetos** — Kanban de produção, tarefas com checklist, agenda de gravações
- **Produção e assets** — upload de vídeos/fotos até 5 GB com versionamento, roteiros rich-text, biblioteca de assets por cliente
- **Portal de aprovações** — cliente revisa entregas com player de vídeo inline, aprova ou solicita ajustes com comentários; limite de rodadas configurável
- **Calendário editorial** — planejamento mensal por plataforma (Instagram, TikTok, LinkedIn, YouTube) com drag-and-drop
- **Propostas e contratos** — templates por tipo de serviço, aceite digital com PDF e registro de data/IP
- **Financeiro** — recebíveis, custos de produção, comissões de freelancers, painel mensal com KPIs
- **Métricas e relatórios** — registro manual de performance por post, relatório mensal em PDF com marca da produtora

## Stack

| Camada | Tecnologia |
|--------|-----------|
| Framework | Next.js 15 (App Router) |
| Backend / Auth / Storage | Supabase (Postgres + RLS + Storage + Realtime) |
| Linguagem | TypeScript 5 |
| Estilo | Tailwind CSS 4 + shadcn/ui |
| Uploads grandes | Uppy 4 + TUS (direto ao Supabase Storage, sem passar pelo servidor) |
| PDF | @react-pdf/renderer 4 (sem Puppeteer) |
| Editor rich-text | Tiptap 2 |
| Drag-and-drop | @dnd-kit/core 6 |
| Calendário | FullCalendar 6 |
| Player de vídeo | react-player 2 |
| E-mail transacional | Resend + react-email |

## Perfis de acesso

| Perfil | Acesso |
|--------|--------|
| **Gestor** | Sistema interno completo + financeiro |
| **Produtor** | Projetos, produção, clientes, calendário |
| **Criativo** | Tarefas atribuídas, uploads, equipamentos |
| **Cliente** | Portal externo — aprovações, calendário e métricas do próprio projeto |

## Biblioteca de componentes (Atomic Design)

Os componentes UI já estão criados em `src/components/`, seguindo o design system StudioMaker (dark-first, tokens em `src/lib/tokens.ts`).

```
src/
├── lib/
│   ├── tokens.ts          # design tokens (cores, status, plataformas)
│   └── utils.ts           # cn() helper (clsx + tailwind-merge)
└── components/
    ├── atoms/             # Button, Badge, Avatar, Input, Text, ProgressBar
    ├── molecules/         # FormField, KpiCard, NavItem, Toast, SearchBar,
    │                      # MediaCard, KanbanCard, ActivityItem, StatusPipeline
    ├── organisms/         # Sidebar, Topbar, KanbanBoard, ProjectPipeline,
    │                      # VideoApprovalPlayer, EditorialCalendar, FinancialChart
    └── templates/         # AppLayout (interno), PortalLayout (cliente)
```

Todos os diretórios têm barrel `index.ts`. Importe de qualquer nível:

```ts
import { Button, KpiCard, Sidebar, AppLayout } from '@/components'
```

## Desenvolvimento

> O app Next.js ainda não foi inicializado. Após o bootstrap com `create-next-app`:

```bash
npm run dev           # servidor de desenvolvimento
npm run build         # build de produção
npm run lint          # ESLint

npx supabase start    # stack local do Supabase (requer Docker)
npx supabase db push  # aplicar migrações pendentes
npx supabase gen types typescript --local > src/types/supabase.ts
```

## Documentação do projeto

| Arquivo | Conteúdo |
|---------|---------|
| `CLAUDE.md` | Guia de arquitetura para o Claude Code |
| `.planning/ROADMAP.md` | 7 fases de desenvolvimento com critérios de sucesso |
| `.planning/REQUIREMENTS.md` | 46 requisitos com REQ-IDs rastreáveis ao PRD |
| `.planning/PROJECT.md` | Contexto, constraints e decisões do projeto |
| `.planning/research/` | Pesquisa de stack, features, arquitetura e pitfalls |
| `docs/PRD_Produtora.md` | PRD original com 46 user stories e critérios de aceite |
| `docs/StudioMaker Design System - Standalone.html` | Design system completo com tokens e telas |
