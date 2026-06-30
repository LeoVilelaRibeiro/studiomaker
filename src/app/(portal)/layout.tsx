import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

/**
 * Portal layout — (portal) route group.
 *
 * Minimal layout for the client portal.
 * Full PortalLayout shell will be wired in Phase 4 (approvals).
 * Phase 1 ships this for the e2e test to verify cliente redirect.
 */
export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/portal/login')
  }

  const role = user.app_metadata?.user_role
  if (role !== 'cliente') {
    redirect('/dashboard')
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#16161C' }}>
      <header
        className="h-[60px] flex items-center px-6 border-b"
        style={{ borderColor: 'rgba(255,255,255,0.07)' }}
      >
        <span className="text-[15px] font-semibold text-text-primary">
          Portal do Cliente
        </span>
      </header>
      <main className="p-6">{children}</main>
    </div>
  )
}
