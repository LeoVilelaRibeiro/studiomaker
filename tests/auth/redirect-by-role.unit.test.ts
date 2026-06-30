import { describe, it, expect } from 'vitest'
import { redirectByRole } from '@/lib/auth/redirect-by-role'

/**
 * Unit tests for redirectByRole() — the role-to-route mapping.
 *
 * TDD GREEN tests: these must pass BEFORE the login page is built.
 * Per PLAN.md Task 3: "Run npx vitest run tests/auth/redirect-by-role.unit.test.ts
 * and confirm it's green BEFORE creating the login page"
 *
 * D-05 contract: gestor→/dashboard, produtor→/projetos, criativo→/tarefas,
 * cliente→/portal, default→/login
 */
describe('redirectByRole', () => {
  it('returns /dashboard for gestor', () => {
    expect(redirectByRole('gestor')).toBe('/dashboard')
  })

  it('returns /projetos for produtor', () => {
    expect(redirectByRole('produtor')).toBe('/projetos')
  })

  it('returns /tarefas for criativo', () => {
    expect(redirectByRole('criativo')).toBe('/tarefas')
  })

  it('returns /portal for cliente', () => {
    expect(redirectByRole('cliente')).toBe('/portal')
  })

  it('returns /login for unknown role (default safe fallback)', () => {
    expect(redirectByRole('unknown')).toBe('/login')
    expect(redirectByRole(undefined)).toBe('/login')
    expect(redirectByRole(null)).toBe('/login')
    expect(redirectByRole('')).toBe('/login')
  })
})
