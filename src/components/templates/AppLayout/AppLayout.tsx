import { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { Sidebar, NavGroup } from '@/components/organisms/Sidebar/Sidebar'
import { Topbar } from '@/components/organisms/Topbar/Topbar'

interface AppLayoutProps {
  navGroups:    NavGroup[]
  activeItemId: string
  onNavigate:   (id: string) => void
  user: {
    name:     string
    role:     string
    initials: string
  }
  pageTitle:       string
  onSearch?:       (q: string) => void
  topbarActions?:  Array<{
    icon:    ReactNode
    label:   string
    onClick: () => void
    hasDot?: boolean
  }>
  primaryAction?: {
    label:   string
    onClick: () => void
    icon?:   ReactNode
  }
  children:   ReactNode
  className?: string
}

export function AppLayout({
  navGroups, activeItemId, onNavigate, user,
  pageTitle, onSearch, topbarActions, primaryAction,
  children, className,
}: AppLayoutProps) {
  return (
    <div className={cn(
      'flex h-screen overflow-hidden bg-bg-primary',
      className,
    )}>
      <Sidebar
        navGroups={navGroups}
        activeItemId={activeItemId}
        onNavigate={onNavigate}
        user={user}
      />

      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Topbar
          title={pageTitle}
          onSearch={onSearch}
          actions={topbarActions}
          primaryAction={primaryAction}
        />

        <main className="flex-1 overflow-y-auto overflow-x-hidden p-7">
          {children}
        </main>
      </div>
    </div>
  )
}
