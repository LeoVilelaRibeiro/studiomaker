import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import type { Database } from '@/types/supabase'

/**
 * Server-side Supabase client.
 *
 * Use in: Server Components, Server Actions, Route Handlers.
 * NOT for: Client Components (use src/lib/supabase/client.ts instead).
 *
 * Pattern from RESEARCH Q1 + official Supabase SSR guide:
 * https://supabase.com/docs/guides/auth/server-side/nextjs
 */
export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            )
          } catch {
            // Server Components cannot set cookies.
            // Middleware handles session token refresh — this catch is expected.
          }
        },
      },
    },
  )
}
