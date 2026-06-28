# Phase 1: Auth & Foundation - Context

**Gathered:** 2026-06-28
**Status:** Ready for planning

<domain>
## Phase Boundary

Login seguro para todos os perfis (Gestor, Produtor, Criativo, Cliente), convite por e-mail para equipe e clientes, reset de senha com expiração, desativação imediata de colaboradores — tudo enforçado por RLS no Postgres. Esta fase entrega o Walking Skeleton: qualquer role consegue fazer login e aterrissar apenas no que lhe é permitido.

</domain>

<decisions>
## Implementation Decisions

### Gestão de usuários da equipe (AUTH-01)
- **D-01:** O Gestor gerencia contas via página dedicada em `/configuracoes/usuarios` — tabela com todos os usuários (ativos, convidados pendentes, desativados), filtros e botão "Novo convite".
- **D-02:** Permissões por módulo são configuráveis por usuário no momento do convite — checkboxes de módulo (CRM, Projetos, Produção, Financeiro, Métricas) que o Gestor marca ao convidar. Role define o acesso padrão, checkboxes refinam.
- **D-03:** Ao desativar um colaborador (AUTH-04), a sessão ativa é encerrada imediatamente via Supabase Admin API (`auth.admin.deleteUser` ou `signOut` com scope `global`). O usuário é redirecionado para `/login` na próxima requisição validada pelo `getUser()`.

### Tela de login da equipe interna (AUTH-01)
- **D-04:** Visual dark seguindo o design system: fundo `#0E0E12`, card centralizado, logo StudioMaker com accent violet `#7C5CFC`. Uma única URL `/login` para Gestor, Produtor e Criativo.
- **D-05:** Redirect pós-login por role: Gestor → `/dashboard`, Produtor → `/projetos`, Criativo → `/tarefas`. O middleware lê `user_role` do JWT e faz o redirect apropriado.

### Primeiro acesso do cliente — portal (AUTH-02)
- **D-06:** Fluxo do link de convite (72h): clica no link → tela de definição de senha → tela de boas-vindas personalizada ("Bem-vindo, [nome]!") → lista de projetos do portal. Três etapas.
- **D-07:** Nas visitas seguintes, o cliente faz login com email + senha em `/portal/login`. Tela separada da equipe interna, com identidade visual mais clean (logo da agência, fundo neutro-escuro, sem sidebar).

### Reset de senha (AUTH-03)
- **D-08:** Após redefinir a senha com sucesso, exibir tela de confirmação ("Senha alterada com sucesso") com link para `/login`. Não redirecionar automaticamente — evitar confusão sobre qual tela de login usar.
- **D-09:** Validação de força de senha: medidor visual (barra fraca/média/forte) durante digitação + mínimo 8 caracteres. Aplicado tanto no primeiro acesso (cliente) quanto no reset de senha (todos os usuários).

### Claude's Discretion
- Estrutura das tabelas Postgres (users, profiles, permissions, invitations) — o planejador decide o schema.
- Implementação do Custom Access Token Hook no Supabase — seguir o padrão do CLAUDE.md.
- Email templates (Resend + react-email) — estilo e copy ficam a cargo do executor.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Arquitetura e stack
- `CLAUDE.md` — Padrões de auth, RLS, route groups `(app)/` e `(portal)/`, regra `(select auth.uid())`, CVE-2025-29927, nunca `getSession()`
- `.planning/REQUIREMENTS.md` — REQ-IDs AUTH-01 a AUTH-04 com critérios de aceite completos
- `.planning/ROADMAP.md` §Phase 1 — Goal, success criteria e dependências da fase

### Design system
- `ui_kits/studiomaker/index.html` — Tokens CSS (cores, espaçamento, bordas) para a tela de login e portal
- `src/lib/tokens.ts` — Design tokens em TypeScript (colors.bg.primary, colors.accent.primary, etc.)
- `src/components/atoms/` — Atoms disponíveis: Button, Input, Text — usar nos formulários de auth
- `src/components/templates/PortalLayout/PortalLayout.tsx` — Template do portal do cliente

### Referência técnica Supabase
- `docs/StudioMaker Design System - Standalone.html` — Telas de referência visual (login, portal)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/components/atoms/Input/Input.tsx` — Input com leftIcon/rightIcon/error state, usar nos formulários de login/reset/convite
- `src/components/atoms/Button/Button.tsx` — Variants primary/secondary/destructive, sizes sm/md/lg, loading state — usar nos CTAs de auth
- `src/components/atoms/Text/Text.tsx` — Variants h1/h2/body/label/micro — hierarquia tipográfica das telas de auth
- `src/components/templates/AppLayout/AppLayout.tsx` — Template interno (Sidebar + Topbar + main) — pós-login da equipe
- `src/components/templates/PortalLayout/PortalLayout.tsx` — Template do cliente (header minimalista + footer "Powered by StudioMaker")

### Established Patterns
- `src/lib/utils.ts` — `cn()` helper (clsx + tailwind-merge) — usar em todos os novos componentes de auth
- `src/lib/tokens.ts` — `statusConfig` e `colors` exportados — usar nas cores de feedback (erro vermelho = `colors.accent.danger`)
- Design system dark-first: bg.primary `#0E0E12`, bg.surface `#16161C`, bg.elevated `#1E1E28`

### Integration Points
- Middleware `middleware.ts` (a criar): lê `user_role` do JWT, redireciona unauthenticated → `/login`, non-client → fora de `(portal)/`
- Supabase Custom Access Token Hook (a criar no Supabase dashboard): injeta `user_role` de `app_metadata` no JWT
- Server Actions para convite, reset e desativação — nunca expor Supabase Admin key no client

</code_context>

<specifics>
## Specific Ideas

- Tela de boas-vindas do cliente deve mostrar o nome do cliente e o nome da agência — usar dados do convite (`invited_name`, `agency_name`)
- Medidor de força de senha: barra colorida abaixo do campo (vermelho/amarelo/verde) que atualiza ao digitar
- A tabela `/configuracoes/usuarios` deve distinguir visualmente: ativo (badge verde), convidado pendente (badge amarelo), desativado (badge cinza)
- O link de convite de 72h usa token único armazenado no Supabase (tabela `invitations`) — não confiar só no token do Supabase Auth, pois precisa carregar o role/módulos do convite

</specifics>

<deferred>
## Deferred Ideas

- SSO / OAuth (Google, Microsoft) — não é requisito desta fase
- 2FA / MFA — fora do escopo do MVP
- Auditoria de login (log de acessos por IP) — não mapeado nos requisitos, registrar como ideia para fase futura

</deferred>

---

*Phase: 1-auth-foundation*
*Context gathered: 2026-06-28*
