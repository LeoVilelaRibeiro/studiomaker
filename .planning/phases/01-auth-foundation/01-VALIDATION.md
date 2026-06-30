---
phase: 1
slug: auth-foundation
status: ready
nyquist_compliant: true
wave_0_complete: false
created: 2026-06-30
---

# Phase 1 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 1.x (unit/integration) + playwright 1.x (e2e) |
| **Config file** | `vitest.config.ts`, `playwright.config.ts` — Wave 0 creates both |
| **Quick run command** | `npx vitest run tests` |
| **Full suite command** | `npx vitest run tests && npx playwright test` |
| **Estimated runtime** | ~30s unit, ~2min e2e |

---

## Sampling Rate

- **After every task commit:** Run `npx vitest run tests`
- **After every plan wave:** Run `npx vitest run tests && npx playwright test`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 30 seconds (unit), 2 minutes (full)

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 1-01-01 | 01-01 | 1 | AUTH-01 | T-01-SC | N/A — file bootstrap | static | `test -f src/lib/supabase/server.ts && test -f src/lib/supabase/admin.ts && test -f src/lib/tokens.ts` | ❌ W0 | ⬜ pending |
| 1-01-02 | 01-01 | 1 | AUTH-01 | T-01-01, T-01-05 | Every public table has RLS; helpers use (select auth.jwt()) | integration | `npx supabase db push && grep -q "app_role" src/types/supabase.ts && node -e "const {execSync}=require('child_process');const r=execSync('npx supabase db query --local \"SELECT count(*) FROM pg_tables WHERE schemaname=\\x27public\\x27 AND NOT rowsecurity\"').toString();if(r.includes(' 0')) process.exit(0); process.exit(1);"` | ❌ W0 | ⬜ pending |
| 1-01-03a | 01-01 | 1 | AUTH-01 | T-01-02, T-01-04 | middleware is UX-only (no .from()), login uses getUser() | unit | `npx vitest run tests/auth/redirect-by-role.unit.test.ts --reporter=verbose` | ❌ W0 | ⬜ pending |
| 1-01-03b | 01-01 | 1 | AUTH-01 | T-01-02, T-01-04 | Unauthenticated blocked; cliente cross-group blocked | e2e | `npx playwright test e2e/auth/login-redirect.spec.ts --project=chromium` | ❌ W0 | ⬜ pending |
| 1-02-01 | 01-02 | 2 | AUTH-01 | T-02-01, T-02-02, T-02-03 | Role via app_metadata not options.data; expired invite rejected; non-gestor blocked | unit | `npx vitest run tests/auth/invite-team.test.ts --reporter=verbose` | ❌ W0 | ⬜ pending |
| 1-02-01e | 01-02 | 2 | AUTH-01 | T-02-03 | Accept invite e2e flow (gestor invites → user accepts → role applied) | e2e | `npx playwright test e2e/auth/accept-team-invite.spec.ts --project=chromium` | ❌ W0 | ⬜ pending |
| 1-02-02 | 01-02 | 2 | AUTH-01 | T-02-03, T-02-04 | Gestor-only table; badges distinguish ativo/pendente/desativado | e2e | `npx playwright test e2e/auth/user-management.spec.ts --project=chromium` | ❌ W0 | ⬜ pending |
| 1-03-01 | 01-03 | 2 | AUTH-02 | T-03-01, T-03-04 | 72h expiry enforced; gestor-only invite; expired invite blocked | unit | `npx vitest run tests/auth/invite-expiry.test.ts --reporter=verbose` | ❌ W0 | ⬜ pending |
| 1-03-02 | 01-03 | 2 | AUTH-02 | T-03-02, T-03-03 | Portal RLS scoped by client_id; cross-group routing blocked | e2e | `npx playwright test e2e/auth/client-first-login.spec.ts --project=chromium` | ❌ W0 | ⬜ pending |
| 1-04-01 | 01-04 | 3 | AUTH-03 | T-04-01, T-04-02 | No user enumeration; reset link single-use (signOut after updateUser) | unit | `npx vitest run tests/auth/password-reset.test.ts --reporter=verbose` | ❌ W0 | ⬜ pending |
| 1-04-01e | 01-04 | 3 | AUTH-03 | T-04-02 | Reset ends on confirmation screen, not auto-redirect | e2e | `npx playwright test e2e/auth/reset-confirm.spec.ts --project=chromium` | ❌ W0 | ⬜ pending |
| 1-04-02 | 01-04 | 3 | AUTH-04 | T-04-03, T-04-04, T-04-05 | ban_duration not deleteUser; no self-ban; history preserved | unit | `npx vitest run tests/auth/deactivation.test.ts --reporter=verbose` | ❌ W0 | ⬜ pending |
| 1-04-02e | 01-04 | 3 | AUTH-04 | T-04-03 | Deactivate blocks login + reactivate restores it | e2e | `npx playwright test e2e/auth/deactivate-user.spec.ts e2e/auth/reactivate-user.spec.ts --project=chromium` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Test files must be created as stubs (empty test suites that run without error) before the implementation tasks they verify. The executor creates them at the start of each plan, as part of the TDD approach.

- [ ] `tests/auth/redirect-by-role.unit.test.ts` — stubs for redirectByRole(all 4 roles + default)
- [ ] `tests/auth/invite-team.test.ts` — stubs for inviteTeamMember + acceptTeamInvite + scorePassword
- [ ] `tests/auth/invite-expiry.test.ts` — stubs for isInviteExpired + inviteClient + acceptClientInvite
- [ ] `tests/auth/password-reset.test.ts` — stubs for requestReset (no enumeration) + submitNewPassword
- [ ] `tests/auth/deactivation.test.ts` — stubs for deactivateUser + reactivateUser + self-ban guard
- [ ] `tests/rls/role-isolation.test.ts` — RLS smoke tests (all public tables have RLS, get_my_role returns correct role)
- [ ] `tests/helpers/supabase.ts` — shared helper: build a Supabase client with a given role's JWT
- [ ] `vitest.config.ts` — jsdom + @vitejs/plugin-react, alias @ → src (created in plan 01 Task 1)
- [ ] `playwright.config.ts` — chromium project, baseURL http://localhost:3000 (created in plan 01 Task 1)
- [ ] e2e stub files for each spec listed above (can be empty describe blocks)

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Walking Skeleton end-to-end | AUTH-01 | JWT inspection + Docker/Supabase local needed | See plan 01-01 Task 4 checkpoint: gestor login → /dashboard, JWT user_role claim, RLS on all tables |
| Password reset confirmation + email | AUTH-03 | Email delivery + real recovery link required | See plan 01-04 Task 3 checkpoint: open reset link → set password → confirm-reset screen → email arrived |
| Deactivate/reactivate residual session delay | AUTH-04 | Timing-sensitive; real Supabase session required | See plan 01-04 Task 3 checkpoint: note delay between ban and session rejection (RESEARCH A3/A5 validation) |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 30s (unit) / 2min (e2e)
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-06-30
