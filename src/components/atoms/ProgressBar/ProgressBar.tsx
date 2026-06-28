import { cn } from '@/lib/utils'

interface ProgressBarProps {
  value:    number  // 0–100
  color?:   string  // hex — defaults to accent-secondary (teal)
  height?:  number  // px
  showLabel?: boolean
  className?: string
}

export function ProgressBar({ value, color = '#00D4AA', height = 4, showLabel = false, className }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value))
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div
        className="w-full rounded-full overflow-hidden"
        style={{ height, background: 'rgba(255,255,255,0.06)' }}
      >
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${clamped}%`, background: color }}
        />
      </div>
      {showLabel && (
        <span className="text-[11px] font-mono text-text-muted">{clamped}%</span>
      )}
    </div>
  )
}

// Thin 3px variant used in Kanban cards
export function MiniProgressBar({ value, color = '#7C5CFC' }: { value: number; color?: string }) {
  return (
    <div className="h-[3px] w-full rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
      <div
        className="h-full rounded-full"
        style={{ width: `${Math.min(100, value)}%`, background: color }}
      />
    </div>
  )
}
