import { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { ProgressBar } from '@/components/atoms/ProgressBar/ProgressBar'
import { TintBadge } from '@/components/atoms/Badge/Badge'

type KpiTone = 'violet' | 'teal' | 'warn' | 'danger'

interface KpiCardProps {
  label:      string
  value:      string | number
  icon:       ReactNode
  tone?:      KpiTone
  // Delta variant
  delta?:     string
  deltaDir?:  'up' | 'down'
  period?:    string
  // Progress variant
  progress?:  number   // 0–100
  progressMeta?: string
  progressTarget?: string
  // Badges variant
  badges?:    Array<{ label: string; tone: 'warn' | 'ok' | 'muted' | 'danger' }>
  className?: string
}

const iconBg: Record<KpiTone, string> = {
  violet: 'bg-accent-primary/15 text-accent-primary',
  teal:   'bg-accent-secondary/12 text-accent-secondary',
  warn:   'bg-accent-warning/12 text-accent-warning',
  danger: 'bg-accent-danger/12 text-accent-danger',
}

export function KpiCard({
  label, value, icon, tone = 'violet',
  delta, deltaDir, period,
  progress, progressMeta, progressTarget,
  badges,
  className,
}: KpiCardProps) {
  return (
    <div className={cn(
      'bg-bg-surface border border-border-default rounded-[14px] p-5 flex flex-col gap-3',
      className,
    )}>
      {/* Header */}
      <div className="flex items-start justify-between">
        <span className="text-[12px] font-medium text-text-secondary">{label}</span>
        <div className={cn('w-8 h-8 rounded-[6px] flex items-center justify-center flex-shrink-0', iconBg[tone])}>
          {icon}
        </div>
      </div>

      {/* Value */}
      <div className="text-[32px] font-bold font-mono leading-none tracking-[-0.04em] text-text-primary">
        {value}
      </div>

      {/* Footer — delta */}
      {(delta || period) && (
        <div className="flex items-center gap-1.5">
          {delta && (
            <span className={cn(
              'flex items-center gap-1 text-[12px] font-semibold',
              deltaDir === 'up'   ? 'text-accent-success' : 'text-accent-danger',
            )}>
              {deltaDir === 'up' ? '↑' : '↓'}{delta}
            </span>
          )}
          {period && <span className="text-[12px] text-text-muted">{period}</span>}
        </div>
      )}

      {/* Footer — progress bar */}
      {progress !== undefined && (
        <div className="flex flex-col gap-1.5">
          <ProgressBar value={progress} />
          {(progressMeta || progressTarget) && (
            <div className="flex justify-between text-[11px] text-text-muted">
              {progressMeta   && <span>{progressMeta}</span>}
              {progressTarget && <span>{progressTarget}</span>}
            </div>
          )}
        </div>
      )}

      {/* Footer — badges */}
      {badges && (
        <div className="flex gap-1.5 flex-wrap">
          {badges.map((b, i) => (
            <TintBadge key={i} tone={b.tone}>{b.label}</TintBadge>
          ))}
        </div>
      )}
    </div>
  )
}
