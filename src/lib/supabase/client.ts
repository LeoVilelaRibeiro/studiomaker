import { createBrowserClient } from '@supabase/ssr'
import type { Database } from '@/types/supabase'

/**
 * Browser-side Supabase client.
 *
 * Use in: Client Components ('use client') — Realtime subscriptions,
 *         auth state listeners, client-side data fetching.
 * NOT for: Server Components, Server Actions, Route Handlers
 *          (use src/lib/supabase/server.ts instead).
 *
 * Pattern from RESEARCH Q1 + official Supabase SSR guide.
 */
export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )
}
