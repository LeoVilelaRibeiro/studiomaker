import { Text } from '@/components/atoms/Text/Text'

/**
 * Portal home — Cliente landing page placeholder.
 *
 * This is the landing route for Cliente role after login.
 * Full portal content (project list, approvals) will be in Phase 4.
 */
export default function PortalHomePage() {
  return (
    <div className="space-y-4">
      <Text as="h1" variant="h2" color="primary">
        Bem-vindo ao portal
      </Text>
      <Text variant="body" color="secondary">
        Seus projetos e aprovações aparecerão aqui — em desenvolvimento.
      </Text>
    </div>
  )
}
