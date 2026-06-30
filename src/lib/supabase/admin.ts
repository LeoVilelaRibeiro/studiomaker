import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/supabase'

/**
 * Supabase Admin client using the service_role key.
 *
 * SECURITY: This client BYPASSES Row Level Security (RLS).
 * - ONLY import this file in 'use server' contexts (Server Actions, Route Handlers).
 * - NEVER import in Client Components or files that may be bundled for the browser.
 * - NEVER prefix SUPABASE_SERVICE_ROLE_KEY with NEXT_PUBLIC_.
 *
 * Used for: user deactivation (ban_duration), invite acceptance (updateUserById
 * to write app_metadata), admin-level DB operations.
 *
 * T-01-03 mitigation: service_role key stays server-side only.
 */
export function createAdminClient() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!serviceRoleKey) {
    throw new Error(
      '[createAdminClient] SUPABASE_SERVICE_ROLE_KEY is not set. ' +
        'Check your .env.local file. This client must only be used in server contexts.',
    )
  }

  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    serviceRoleKey,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  )
}
