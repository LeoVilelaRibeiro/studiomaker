# StudioMaker — Sistema de Gerenciamento de Produtora

## What This Is

Sistema web interno para produtoras de conteúdo (vídeo e foto para redes sociais) que centraliza CRM, projetos, produção, aprovações de conteúdo, calendário editorial, financeiro e métricas em uma única plataforma. Substitui o fluxo disperso em WhatsApp, planilhas e e-mail. Quatro perfis de acesso: Gestor, Produtor, Criativo e Cliente — com portal dedicado para o cliente final aprovar entregas e acompanhar projetos.

## Core Value

O cliente consegue visualizar e aprovar entregas diretamente no portal, eliminando ciclos de aprovação por WhatsApp e garantindo rastreabilidade de versões e feedbacks.

## Requirements

### Validated

(None yet — ship to validate)

### Active

**EP-01 — Autenticação e Perfis**
- [ ] Gestor cria contas e define perfis (Gestor, Produtor, Criativo, Cliente) com permissões por módulo
- [ ] Cliente acessa portal via convite por e-mail (link válido 72h)
- [ ] Qualquer usuário redefine senha via link por e-mail (expira em 1h)
- [ ] Gestor desativa colaborador preservando histórico

**EP-02 — Gestão de Clientes (CRM)**
- [ ] Gestor cadastra clientes (razão social, CNPJ/CPF, contato, redes ativas, segmento) com validação de duplicatas
- [ ] Produtor visualiza histórico completo de projetos do cliente com filtro por período
- [ ] Gestor registra notas internas por cliente (rich-text, visível apenas à equipe)
- [ ] Gestor vincula personas/público-alvo ao cliente com exibição no briefing
- [ ] Gestor acessa painel de clientes ativos com indicador de inatividade > 30 dias

**EP-03 — Propostas e Contratos**
- [ ] Gestor cria proposta a partir de template por tipo de serviço com preview em PDF
- [ ] Gestor envia proposta ao cliente pelo sistema; cliente pode aceitar/recusar/comentar
- [ ] Cliente aceita proposta no portal com registro de data/hora/IP e geração de PDF
- [ ] Gestor registra contratos recorrentes com alertas de vencimento (30 e 7 dias)
- [ ] Gestor gera aditivos de contrato vinculados ao original com mesmo fluxo de aceite

**EP-04 — Gestão de Projetos**
- [ ] Produtor cria projeto vinculado a cliente com escopo, datas e entregas
- [ ] Kanban de produção configurável com 5 colunas padrão e cards arrastáveis
- [ ] Produtor atribui tarefas com responsável, prazo e checklist, com notificação in-app e e-mail
- [ ] Criativo vê visão pessoal de tarefas ordenável por prazo/prioridade
- [ ] Produtor acompanha calendário editorial mensal com drag-and-drop para reagendar
- [ ] Gestor vê dashboard de projetos com semáforo de risco e filtro por cliente/período
- [ ] Produtor registra agenda de gravações com detecção de conflito de agenda/equipamento

**EP-05 — Produção e Assets**
- [ ] Produtor cria e edita roteiros rich-text com versionamento e exportação PDF/DOCX
- [ ] Criativo faz upload de arquivos brutos (até 5GB, MP4/MOV/JPG/PNG/RAW/ProRes)
- [ ] Criativo registra versões de edição (v1, v2…) com versão ativa marcada e versões anteriores imutáveis
- [ ] Produtor mantém biblioteca de assets do cliente (logo, paleta, trilha, fonte) com busca e preview inline
- [ ] Criativo registra equipamentos utilizados por gravação com histórico de uso e flag de manutenção

**EP-06 — Aprovações — Portal do Cliente**
- [ ] Produtor envia entrega para aprovação com link e prazo; status muda para "Aguardando aprovação"
- [ ] Cliente visualiza vídeo (player inline) ou foto (zoom) no portal, compatível com mobile
- [ ] Cliente aprova ou solicita ajustes com comentário obrigatório e checkboxes de tipo (timing, cor, texto, áudio)
- [ ] Produtor recebe notificação in-app e e-mail com resumo do feedback do cliente
- [ ] Cliente vê todos os projetos e status de entregas com barra de progresso no portal
- [ ] Gestor define limite de rodadas de ajuste por projeto com alerta ao atingir e registro de custo extra

**EP-07 — Entrega e Calendário Editorial**
- [ ] Produtor registra post final com legenda, hashtags, data/hora e preview por plataforma
- [ ] Cliente visualiza calendário editorial mensal no portal com filtro por rede social
- [ ] Produtor exporta calendário editorial em PDF ou XLSX com logo da produtora
- [ ] Produtor recebe alerta 48h antes de publicação sem arquivo final confirmado

**EP-08 — Financeiro**
- [ ] Gestor registra valores a receber por projeto/mensalidade com vínculo a contrato
- [ ] Gestor marca pagamento como recebido com método e data; histórico imutável
- [ ] Gestor registra custos de produção por categoria com alerta de estouro de budget
- [ ] Gestor acessa painel financeiro mensal com KPIs e gráfico dos últimos 6 meses
- [ ] Gestor recebe alertas de cobranças vencidas (D+1 e D+7) com relatório exportável
- [ ] Gestor registra comissões/cachês de freelancers por projeto com relatório consolidado

**EP-09 — Métricas e Relatórios**
- [ ] Produtor registra métricas por post manualmente (alcance, impressões, engajamento)
- [ ] Gestor gera relatório mensal de resultados por cliente em PDF com logo da produtora
- [ ] Cliente visualiza resumo de métricas do mês no portal (alcance, engajamento, top post)
- [ ] Gestor compara métricas entre períodos com variação percentual destacada e exportação

### Out of Scope

- Multi-tenancy (múltiplas produtoras) — sistema interno para uma única empresa
- Integração direta com APIs de redes sociais (publicação automática) — entrada manual de métricas e agendamento externo
- App mobile nativo — responsivo via web no portal do cliente; equipe usa desktop
- Integração com Google Calendar (v1) — mencionado como "integração futura" no PRD

## Context

- **Design system**: StudioMaker Design System disponível em `docs/StudioMaker Design System - Standalone.html` — tokens, componentes e telas já definidos; deve ser seguido na implementação
- **PRD de referência**: `docs/PRD_Produtora.md` com todas as 46 user stories e critérios de aceite detalhados
- **Perfis de acesso**: Gestor (GE) e Produtor (PR) acessam sistema interno completo; Criativo (CR) tem visão focada em tarefas/assets; Cliente (CL) acessa apenas o portal externo
- **Uploads**: arquivos grandes (até 5GB) exigem estratégia de upload direto para storage (Supabase Storage com signed URLs)

## Constraints

- **Stack**: Next.js + Supabase (Postgres + Auth + Storage) — decisão tomada
- **Tenant**: Single-tenant — sem necessidade de isolamento multi-empresa no schema
- **Uploads**: Supabase Storage com RLS para isolamento por cliente
- **PDF generation**: server-side (não depender de bibliotecas client-only frágeis)

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Next.js + Supabase | Fullstack React com Postgres gerenciado, auth pronto e storage integrado — ideal para CRUD-heavy com uploads grandes | — Pending |
| Single-tenant | Sistema interno de uma produtora; sem overhead de multi-tenancy | — Pending |
| Portal do cliente separado | Clientes acessam subconjunto restrito de dados; isolamento por RLS + perfil | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-06-28 after initialization*
