import { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { SearchBar } from '@/components/molecules/SearchBar/SearchBar'
import { Button } from '@/components/atoms/Button/Button'

interface TopbarAction {
  icon:     ReactNode
  label:    string
  onClick:  () => void
  hasDot?:  boolean   // notification indicator
}

interface TopbarProps {
  title:       string
  onSearch?:   (q: string) => void
  actions?:    TopbarAction[]
  primaryAction?: {
    label:   string
    onClick: () => void
    icon?:   ReactNode
  }
  className?:  string
}

export function Topbar({ title, onSearch, actions, primaryAction, className }: TopbarProps) {
  return (
    <header className={cn(
      'h-[60px] flex items-center gap-4 px-7',
      'border-b border-border-default bg-bg-surface flex-shrink-0',
      className,
    )}>
      <span className="text-[16px] font-bold tracking-[-0.2px] text-text-primary">{title}</span>

      {onSearch && (
        <SearchBar
          placeholder="Buscar projetos, clientes…"
          onChange={(e) => onSearch(e.target.value)}
          className="ml-3"
        />
      )}

      <div className="ml-auto flex items-center gap-2">
        {actions?.map((action, i) => (
          <div key={i} className="relative">
            <Button
              variant="icon"
              size="sm"
              onClick={action.onClick}
              title={action.label}
              aria-label={action.label}
            >
              {action.icon}
            </Button>
            {action.hasDot && (
              <span className="absolute top-1 right-1 w-[7px] h-[7px] rounded-full bg-accent-danger border-[1.5px] border-bg-surface" />
            )}
          </div>
        ))}

        {primaryAction && (
          <Button variant="primary" size="sm" onClick={primaryAction.onClick}>
            {primaryAction.icon && <span>{primaryAction.icon}</span>}
            {primaryAction.label}
          </Button>
        )}
      </div>
    </header>
  )
}
