import { test, expect } from '@playwright/test'

/**
 * E2E: Login redirect by role
 *
 * Prerequisites:
 *   - `npx supabase start` running
 *   - `npx supabase db push` applied
 *   - `npm run dev` running on port 3000
 *   - A gestor test user seeded in local Supabase:
 *     email: gestor@studiomaker.local
 *     password: Gestor123!
 *     role: 'gestor' in public.user_roles
 *
 * Tests:
 *   1. Unauthenticated GET /dashboard → 307 redirect to /login
 *   2. Gestor login → lands on /dashboard
 */

const GESTOR_EMAIL = process.env.E2E_GESTOR_EMAIL ?? 'gestor@studiomaker.local'
const GESTOR_PASSWORD = process.env.E2E_GESTOR_PASSWORD ?? 'Gestor123!'

test.describe('Auth: Login redirect', () => {
  test('unauthenticated access to /dashboard redirects to /login', async ({
    page,
  }) => {
    // Clear any existing session
    await page.context().clearCookies()

    // Navigate to protected route
    await page.goto('/dashboard')

    // Should be redirected to /login
    await expect(page).toHaveURL('/login')

    // Login page should show the dark theme with StudioMaker branding
    await expect(page.locator('text=StudioMaker')).toBeVisible()
    await expect(page.locator('text=Entrar')).toBeVisible()
  })

  test('gestor login redirects to /dashboard', async ({ page }) => {
    // Start from login page
    await page.goto('/login')

    // Fill in credentials
    await page.fill('input[type="email"]', GESTOR_EMAIL)
    await page.fill('input[type="password"]', GESTOR_PASSWORD)

    // Submit
    await page.click('button[type="submit"]')

    // Should redirect to /dashboard after successful login
    await expect(page).toHaveURL('/dashboard')

    // Dashboard should be visible (placeholder content)
    await expect(page.locator('text=Dashboard')).toBeVisible()
  })

  test('login form shows error for invalid credentials', async ({ page }) => {
    await page.goto('/login')

    await page.fill('input[type="email"]', 'wrong@example.com')
    await page.fill('input[type="password"]', 'wrongpassword')

    await page.click('button[type="submit"]')

    // Should NOT redirect — should show error
    await expect(page).toHaveURL('/login')
    await expect(
      page.locator('text=Email ou senha incorretos'),
    ).toBeVisible()
  })
})
