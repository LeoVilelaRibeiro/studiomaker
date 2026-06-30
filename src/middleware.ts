import { createServerClient } from '@supabase/ssr'
import { NextRequest, NextResponse } from 'next/server'

/**
 * Next.js middleware — token refresh + coarse role routing.
 *
 * SECURITY NOTE: This middleware is UX routing only.
 * CVE-2025-29927: The `x-middleware-subrequest` header can bypass Next.js middleware.
 * Postgres RLS policies are the authoritative security layer — they protect data
 * even if this middleware is bypassed (T-01-02 mitigation from PLAN.md threat model).
 *
 * What this middleware does:
 *   1. Refreshes the session token (getClaims() validates JWT locally via JWKS)
 *   2. Redirects unauthenticated users to /login
 *   3. Redirects 'cliente' role away from internal app routes to /portal
 *   4. Redirects non-client roles away from /portal to /dashboard
 *
 * What this middleware does NOT do:
 *   - No DB queries (supabase.from() is FORBIDDEN here — Edge Runtime + RESEARCH P1)
 *   - No per-user data access
 *   - No fine-grained permission checks (those happen in Server Components/RLS)
 *
 * Post-login role redirect (Gestor→/dashboard, Produtor→/projetos, Criativo→/tarefas)
 * is done in the login Server Action (src/app/login/actions.ts), NOT here.
 *
 * References:
 *   - RESEARCH Q1: middleware pattern (getClaims, not getSession or getUser)
 *   - CLAUDE.md: Auth & Roles, CVE-2025-29927 note
 *   - PLAN.md T-01-02: middleware-only access control is insufficient
 */

/** Public paths that do not require authentication */
const PUBLIC_PATHS = ['/login', '/portal/login', '/auth']

function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.some((path) => pathname.startsWith(path))
}

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request })

  // CRITICAL: This client creation + getClaims() refreshes the session token.
  // Do NOT remove or move this — it must run on every request.
  // CRITICAL: No .from() calls here — Edge Runtime cannot access Postgres (RESEARCH P1)
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value)
            response.cookies.set(name, value, options)
          })
        },
      },
    },
  )

  // getClaims() validates the JWT locally using JWKS — no network call to Supabase.
  // Use getClaims() in middleware (fast, no network).
  // Use getUser() in Server Components/Actions (validates with Supabase Auth server).
  // NEVER use getSession() — it trusts the cookie and can be spoofed (T-01-04).
  const { data } = await supabase.auth.getClaims()
  const claims = data?.claims

  const { pathname } = request.nextUrl

  // ── Unauthenticated routing ────────────────────────────────────────────────
  if (!claims) {
    // Allow unauthenticated access to public paths
    if (isPublicPath(pathname)) {
      return response
    }
    // Redirect all other unauthenticated requests to /login
    return NextResponse.redirect(new URL('/login', request.url))
  }

  const role = claims?.user_role as string | undefined

  // ── Portal routing ─────────────────────────────────────────────────────────
  // Portal routes (/portal/*): only 'cliente' role is allowed
  if (pathname.startsWith('/portal')) {
    if (role !== 'cliente') {
      // Internal team member visiting portal → redirect to internal dashboard
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }
    return response
  }

  // ── Internal app routing ───────────────────────────────────────────────────
  // Internal app routes: 'cliente' role must be redirected to portal
  if (role === 'cliente' && !isPublicPath(pathname)) {
    return NextResponse.redirect(new URL('/portal', request.url))
  }

  return response
}

export const config = {
  // Match all request paths except:
  // - _next/static (static files)
  // - _next/image (image optimization files)
  // - favicon.ico
  // - Static asset extensions
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
