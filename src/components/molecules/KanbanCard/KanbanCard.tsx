import { cn } from '@/lib/utils'
import { Avatar } from '@/components/atoms/Avatar/Avatar'

interface KanbanCardProps {
  title:      string
  assignees?: Array<{ initials: string; color?: string }>
  dueDate?:   string
  fileCount?: number
  priority?:  'low' | 'medium' | 'high'
  typeColor?: string   // left-border accent color matching the content type
  isDragging?: boolean
  className?: string
  onClick?:   () => void
}

const priorityColors = {
  low:    '#9896A8',
  medium: '#F59E0B',
  high:   '#EF4444',
}

export function KanbanCard({
  title, assignees, dueDate, fileCount, priority,
  typeColor = '#7C5CFC', isDragging, className, onClick,
}: KanbanCardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'bg-bg-elevated border rounded-[10px] p-3 cursor-pointer',
        'border-border-subtle hover:border-border-default',
        'transition-all duration-150',
        isDragging && 'rotate-[1deg] shadow-[0_8px_24px_rgba(0,0,0,0.5)] scale-[1.02]',
        className,
      )}
      style={{ borderLeft: `3px solid ${typeColor}` }}
    >
      <p className="text-[13px] font-medium text-text-primary leading-snug">{title}</p>

      <div className="flex items-center gap-2 mt-2.5">
        {/* Assignees */}
        {assignees && assignees.length > 0 && (
          <div className="flex -space-x-1.5">
            {assignees.slice(0, 3).map((a, i) => (
              <Avatar key={i} initials={a.initials} color={a.color} size="xs" className="ring-1 ring-bg-elevated" />
            ))}
          </div>
        )}

        {/* Due date */}
        {dueDate && (
          <span className="text-[11px] text-text-muted flex items-center gap-1">
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <circle cx="5" cy="5" r="4" stroke="currentColor" strokeWidth="1.2"/>
              <path d="M5 2.5V5L6.5 6.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
            </svg>
            {dueDate}
          </span>
        )}

        {/* File count */}
        {fileCount !== undefined && fileCount > 0 && (
          <span className="text-[11px] text-text-muted flex items-center gap-1 ml-auto">
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path d="M2 1.5h4L8 3.5v5H2v-7z" stroke="currentColor" strokeWidth="1.2"/>
              <path d="M6 1.5V4H8" stroke="currentColor" strokeWidth="1.2"/>
            </svg>
            {fileCount}
          </span>
        )}

        {/* Priority dot */}
        {priority && (
          <div
            className="w-2 h-2 rounded-full ml-auto flex-shrink-0"
            style={{ background: priorityColors[priority] }}
            title={`Prioridade ${priority}`}
          />
        )}
      </div>
    </div>
  )
}
