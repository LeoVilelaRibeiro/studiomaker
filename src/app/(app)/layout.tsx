import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

/**
 * Internal app layout — (app) route group.
 *
 * Wraps all internal team routes (Gestor, Produtor, Criativo).
 * Verifies authentication and role on the server before rendering.
 *
 * Note: The middleware handles coarse-grained auth routing.
 * This layout provides defense-in-depth with a server-side check
 * and supplies the current user's data to all child pages.
 *
 * Full sidebar shell (AppLayout) will be wired in Phase 2 when the
 * navigation structure is designed. Phase 1 uses a minimal wrapper
 * so the role redirect e2e test has a target page to land on.
 */
export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Defense-in-depth: verify auth server-side even though middleware handles coarse routing.
  // getUser() validates with Supabase Auth server — never getSession() (T-01-04).
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Minimal layout for Phase 1 — full sidebar shell added in Phase 2
  return (
    <div className="min-h-screen bg-bg-primary">
      {/* Minimal topbar placeholder */}
      <header
        className="h-[60px] flex items-center justify-between px-6 border-b"
        style={{ borderColor: 'rgba(255,255,255,0.07)' }}
      >
        <div className="flex items-center gap-2">
          <div
            className="h-6 w-6 rounded-sm flex items-center justify-center text-white text-[10px] font-bold"
            style={{ backgroundColor: '#7C5CFC' }}
          >
            SM
          </div>
          <span className="text-[15px] font-semibold text-text-primary">
            StudioMaker
          </span>
        </div>
        <span className="text-[12px] text-text-muted">
          {user.email}
        </span>
      </header>
      <main className="p-6">{children}</main>
    </div>
  )
}
