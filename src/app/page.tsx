import { redirect } from 'next/navigation'

/**
 * Root page — redirects to /login.
 * The middleware handles this for authenticated users.
 */
export default function RootPage() {
  redirect('/login')
}
