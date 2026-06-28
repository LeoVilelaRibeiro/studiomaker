# Phase 1: Auth & Foundation - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-06-28
**Phase:** 1-auth-foundation
**Areas discussed:** Convite e gestão de usuários, Tela de login da equipe, Primeiro acesso do cliente (portal), Feedback de reset de senha

---

## Convite e Gestão de Usuários (AUTH-01 / AUTH-04)

| Opção | Descrição | Selecionado |
|-------|-----------|-------------|
| Modal rápida em qualquer tela | Botão flutuante ou no topo, abre modal com email + role | |
| Página dedicada /configuracoes/usuarios | Tabela completa de usuários com filtros e botão de novo convite | ✓ |

**User's choice:** Página dedicada `/configuracoes/usuarios`
**Notes:** Preferência por visibilidade completa do time — ver ativos, pendentes e desativados juntos.

| Opção | Descrição | Selecionado |
|-------|-----------|-------------|
| Fixas por role | Gestor vê tudo, Criativo vê menos — definido no código | |
| Configuráveis por usuário no convite | Gestor define módulos ao convidar, via checkboxes | ✓ |

**User's choice:** Configuráveis por usuário no convite
**Notes:** Flexibilidade para dar acesso parcial a freelancers ou pessoas em roles não-padrão.

| Opção | Descrição | Selecionado |
|-------|-----------|-------------|
| Encerra imediatamente (server-side) | Supabase Admin API revoga token. Mais seguro. | ✓ |
| Bloqueia apenas novo login | Sessão atual expira naturalmente (~1h) | |

**User's choice:** Encerra imediatamente (server-side)

---

## Tela de Login da Equipe

| Opção | Descrição | Selecionado |
|-------|-----------|-------------|
| Dark com logo (design system) | Fundo #0E0E12, accent violet, logo StudioMaker | ✓ |
| Neutra / minimalista | Branca ou cinza claro | |

**User's choice:** Dark com logo, seguindo o design system

| Opção | Descrição | Selecionado |
|-------|-----------|-------------|
| Todos para /dashboard | Dashboard genérico adaptado por role | |
| Cada role para sua tela principal | Gestor → /dashboard, Produtor → /projetos, Criativo → /tarefas | ✓ |

**User's choice:** Redirect por role para a tela principal de cada um

---

## Primeiro Acesso do Cliente (Portal)

| Opção | Descrição | Selecionado |
|-------|-----------|-------------|
| Define senha → entra direto no portal | Sem tela de boas-vindas | |
| Define senha → tela de boas-vindas → portal | Tela personalizada entre senha e portal | ✓ |

**User's choice:** Define senha → tela de boas-vindas → portal
**Notes:** Experiência mais acolhedora para o cliente externo.

| Opção | Descrição | Selecionado |
|-------|-----------|-------------|
| Email + senha em /portal/login | Tela de login separada com identidade do portal | ✓ |
| Magic link por e-mail sempre | Acesso sem senha, link por e-mail a cada visita | |

**User's choice:** Email + senha em `/portal/login`

---

## Feedback de Reset de Senha (AUTH-03)

| Opção | Descrição | Selecionado |
|-------|-----------|-------------|
| Tela de confirmação → link para /login | Página intermediária de sucesso | ✓ |
| Redireciona direto para /login com toast | Sem tela intermediária | |

**User's choice:** Tela de confirmação com link para `/login`

| Opção | Descrição | Selecionado |
|-------|-----------|-------------|
| Mínimo 8 caracteres, sem medidor visual | Validação simples no submit | |
| Medidor visual de força + mínimo 8 caracteres | Barra fraca/média/forte ao digitar | ✓ |

**User's choice:** Medidor visual de força de senha

---

## Claude's Discretion

- Schema das tabelas Postgres (users, profiles, permissions, invitations)
- Implementação do Custom Access Token Hook
- Email templates (copy e estilo via Resend + react-email)

## Deferred Ideas

- SSO / OAuth — fora do escopo MVP
- 2FA / MFA — não mapeado nos requisitos
- Auditoria de login com log por IP — ideia para fase futura
