import { Text } from '@/components/atoms/Text/Text'

/**
 * Dashboard — Gestor landing page placeholder.
 *
 * This is the landing route for Gestor role (D-05).
 * Full dashboard content will be implemented in Phase 2.
 * Phase 1 ships this page so the e2e login redirect test has a target.
 */
export default function DashboardPage() {
  return (
    <div className="space-y-4">
      <Text as="h1" variant="h2" color="primary">
        Dashboard
      </Text>
      <Text variant="body" color="secondary">
        Visão geral da produtora — em desenvolvimento.
      </Text>
    </div>
  )
}
