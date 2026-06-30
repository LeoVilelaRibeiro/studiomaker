import { Text } from '@/components/atoms/Text/Text'

/**
 * Projetos — Produtor landing page placeholder.
 *
 * This is the landing route for Produtor role (D-05).
 * Full project management content will be implemented in Phase 3.
 * Phase 1 ships this page so the e2e login redirect test has a target.
 */
export default function ProjetosPage() {
  return (
    <div className="space-y-4">
      <Text as="h1" variant="h2" color="primary">
        Projetos
      </Text>
      <Text variant="body" color="secondary">
        Gestão de projetos e Kanban — em desenvolvimento.
      </Text>
    </div>
  )
}
