import { cn } from '@/lib/utils'
import { statusConfig, StatusKey } from '@/lib/tokens'

interface StatusBadgeProps {
  status: StatusKey
  className?: string
}

// Status badge — left-border 2px + tinted bg + colored text
export function StatusBadge({ status, className }: StatusBadgeProps) {
  const cfg = statusConfig[status]
  return (
    <span
      className={cn('inline-flex items-center px-2 py-0.5 text-[11px] font-semibold rounded-[4px]', className)}
      style={{
        background:  cfg.bg,
        borderLeft:  `2px solid ${cfg.border}`,
        color:       cfg.text,
      }}
    >
      {cfg.label}
    </span>
  )
}

// Inline pill badge — used in nav items and counters
interface PillBadgeProps {
  children: React.ReactNode
  color?: 'primary' | 'danger'
  className?: string
}

export function PillBadge({ children, color = 'primary', className }: PillBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-1.5 py-0.5 text-[10px] font-bold rounded-full text-white',
        color === 'primary' ? 'bg-accent-primary' : 'bg-accent-danger',
        className,
      )}
    >
      {children}
    </span>
  )
}

// General tinted badge — info / ok / muted
interface TintBadgeProps {
  children: React.ReactNode
  tone?: 'warn' | 'ok' | 'muted' | 'danger'
  className?: string
}

export function TintBadge({ children, tone = 'muted', className }: TintBadgeProps) {
  const tones = {
    warn:   'bg-accent-warning/15 text-accent-warning',
    ok:     'bg-accent-success/15 text-accent-success',
    muted:  'bg-white/[0.06] text-text-secondary',
    danger: 'bg-accent-danger/14 text-accent-danger',
  }
  return (
    <span className={cn('inline-flex items-center px-2 py-0.5 text-[11px] font-semibold rounded-full', tones[tone], className)}>
      {children}
    </span>
  )
}
