import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/supabase'

/**
 * Test helper: create a Supabase client authenticated as a specific role.
 *
 * For RLS integration tests — each test calls this with the appropriate
 * JWT to simulate a user of that role attempting data access.
 *
 * Usage:
 *   const client = await createTestClient('gestor')
 *   const { data } = await client.from('profiles').select()
 */

const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? 'http://127.0.0.1:54321'
const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ''
const SUPABASE_SERVICE_ROLE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY ?? ''

/**
 * Returns an admin client (service_role) for test setup/teardown.
 * Use to insert/delete test fixtures without RLS.
 */
export function createAdminTestClient() {
  return createClient<Database>(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}

/**
 * Returns an anon client (no auth).
 * Use to verify that unauthenticated requests are blocked by RLS.
 */
export function createAnonTestClient() {
  return createClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY)
}

/**
 * Returns a client authenticated with a custom JWT carrying `user_role`.
 * Used in RLS tests to simulate each role's data access.
 *
 * @param jwt - A signed JWT containing `user_role` and `sub` (user_id) claims
 */
export function createAuthenticatedTestClient(jwt: string) {
  const client = createClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY)
  // Override the auth header with the provided JWT
  // Supabase client uses Authorization: Bearer <jwt> for authenticated requests
  return createClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: {
      headers: {
        Authorization: `Bearer ${jwt}`,
      },
    },
    auth: { autoRefreshToken: false, persistSession: false },
  })
}

/**
 * Creates a test user in Supabase Auth and inserts their role.
 * Returns { userId, email, password } for use in tests.
 * Always clean up with deleteTestUser() in afterAll/afterEach.
 */
export async function createTestUser(
  email: string,
  password: string,
  role: Database['public']['Enums']['app_role'],
) {
  const admin = createAdminTestClient()

  const { data: { user }, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    app_metadata: { user_role: role },
  })

  if (error || !user) throw new Error(`createTestUser failed: ${error?.message}`)

  await admin.from('user_roles').insert({ user_id: user.id, role })

  return { userId: user.id, email, password, role }
}

/**
 * Deletes a test user and their related data.
 */
export async function deleteTestUser(userId: string) {
  const admin = createAdminTestClient()
  await admin.auth.admin.deleteUser(userId)
}
