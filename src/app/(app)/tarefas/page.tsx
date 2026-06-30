import { Text } from '@/components/atoms/Text/Text'

/**
 * Tarefas — Criativo landing page placeholder.
 *
 * This is the landing route for Criativo role (D-05).
 * Full task view content will be implemented in Phase 3.
 * Phase 1 ships this page so the e2e login redirect test has a target.
 */
export default function TarefasPage() {
  return (
    <div className="space-y-4">
      <Text as="h1" variant="h2" color="primary">
        Tarefas
      </Text>
      <Text variant="body" color="secondary">
        Visão pessoal de tarefas — em desenvolvimento.
      </Text>
    </div>
  )
}
