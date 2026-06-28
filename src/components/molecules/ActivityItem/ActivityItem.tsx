import { Avatar } from '@/components/atoms/Avatar/Avatar'
import { cn } from '@/lib/utils'

interface ActivityItemProps {
  who:      { initials: string; color?: string; name: string }
  action:   string
  time:     string
  className?: string
}

export function ActivityItem({ who, action, time, className }: ActivityItemProps) {
  return (
    <div className={cn('flex items-start gap-2.5 py-2', className)}>
      <Avatar initials={who.initials} color={who.color} size="sm" className="flex-shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        <p className="text-[12px] text-text-secondary leading-snug">
          <span className="font-semibold text-text-primary">{who.name}</span>{' '}
          {action}
        </p>
        <p className="text-[11px] text-text-muted mt-0.5">{time}</p>
      </div>
    </div>
  )
}
