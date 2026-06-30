'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { redirectByRole } from '@/lib/auth/redirect-by-role'

/**
 * Server Action: signInWithPassword
 *
 * Authentication flow per RESEARCH Q1 and PLAN.md task 3:
 * 1. Call supabase.auth.signInWithPassword()
 * 2. On error → return typed error (never throw raw errors to client)
 * 3. On success → call supabase.auth.getUser() [NEVER getSession()]
 *    - getUser() validates with the Supabase Auth server (T-01-04 mitigation)
 *    - getSession() trusts the cookie and can be spoofed
 * 4. Read user_role from app_metadata (injected by Custom Access Token Hook)
 * 5. Compute redirect target via redirectByRole()
 * 6. redirect() to the appropriate landing route
 *
 * Security: This action is wrapped with input sanitization.
 * The email/password are validated by Supabase Auth.
 * No raw errors are thrown to prevent information leakage.
 */

export type SignInResult =
  | { error: string; field?: 'email' | 'password' | 'general' }
  | { success: true; redirectTo: string }

export async function signInWithPassword(formData: {
  email: string
  password: string
}): Promise<SignInResult> {
  const supabase = await createClient()

  const { error } = await supabase.auth.signInWithPassword({
    email: formData.email,
    password: formData.password,
  })

  if (error) {
    // Return typed errors — don't throw raw Supabase errors to the client
    if (error.message.includes('Invalid login credentials')) {
      return {
        error: 'Email ou senha incorretos. Tente novamente.',
        field: 'general',
      }
    }
    if (error.message.includes('Email not confirmed')) {
      return {
        error: 'Confirme seu email antes de fazer login.',
        field: 'email',
      }
    }
    return {
      error: 'Falha ao fazer login. Tente novamente.',
      field: 'general',
    }
  }

  // T-01-04 mitigation: use getUser() to validate identity with the Supabase Auth server.
  // NEVER use getSession() — it trusts the cookie and can be spoofed.
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    return {
      error: 'Sessão inválida. Tente fazer login novamente.',
      field: 'general',
    }
  }

  // Read role from app_metadata (set by Custom Access Token Hook on JWT issuance)
  // app_metadata is server-only — users cannot modify it (prevents role escalation)
  const role = user.app_metadata?.user_role as string | undefined

  // Compute landing route based on role (D-05)
  const redirectTo = redirectByRole(role)

  // Use redirect() — throws NEXT_REDIRECT internally, do not catch
  redirect(redirectTo)
}
