/**
 * Map a JWT user_role claim to the appropriate landing route after login.
 *
 * D-05 decision from CONTEXT.md:
 *   - gestor    → /dashboard
 *   - produtor  → /projetos
 *   - criativo  → /tarefas
 *   - cliente   → /portal
 *   - unknown   → /login (fail-safe: re-present login)
 *
 * This function is pure (no side effects) and is tested in:
 *   tests/auth/redirect-by-role.unit.test.ts
 */
export function redirectByRole(role: string | undefined | null): string {
  switch (role) {
    case 'gestor':
      return '/dashboard'
    case 'produtor':
      return '/projetos'
    case 'criativo':
      return '/tarefas'
    case 'cliente':
      return '/portal'
    default:
      return '/login'
  }
}
