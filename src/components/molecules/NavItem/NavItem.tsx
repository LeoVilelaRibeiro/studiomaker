import { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { PillBadge } from '@/components/atoms/Badge/Badge'

interface NavItemProps {
  icon:       ReactNode
  label:      string
  active?:    boolean
  badge?:     string | number
  badgeTone?: 'primary' | 'danger'
  onClick?:   () => void
  className?: string
}

export function NavItem({ icon, label, active, badge, badgeTone = 'primary', onClick, className }: NavItemProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full flex items-center gap-2.5 px-2.5 py-2 rounded-[6px] text-[13.5px] font-medium',
        'transition-colors duration-150 cursor-pointer text-left',
        active
          ? 'bg-accent-primary/15 text-accent-primary'
          : 'text-text-secondary hover:bg-bg-elevated hover:text-text-primary',
        className,
      )}
    >
      <span className={cn('flex-shrink-0 opacity-80', active && 'opacity-100')}>
        {icon}
      </span>
      <span className="flex-1 truncate">{label}</span>
      {badge !== undefined && (
        <PillBadge color={badgeTone}>{badge}</PillBadge>
      )}
    </button>
  )
}

// Section label inside the nav
export function NavSectionLabel({ children }: { children: ReactNode }) {
  return (
    <span className="block px-2.5 pt-2.5 pb-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-text-muted select-none">
      {children}
    </span>
  )
}
