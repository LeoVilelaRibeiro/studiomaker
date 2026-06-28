import { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type ToastTone = 'info' | 'success' | 'warning' | 'error'

interface ToastProps {
  tone:       ToastTone
  title:      string
  description?: string
  onClose?:   () => void
  className?: string
}

const toneConfig: Record<ToastTone, { border: string; icon: string; iconColor: string }> = {
  info:    { border: 'border-border-strong',      icon: 'ⓘ', iconColor: 'text-text-secondary' },
  success: { border: 'border-accent-success/40',  icon: '✓', iconColor: 'text-accent-success' },
  warning: { border: 'border-accent-warning/40',  icon: '⚠', iconColor: 'text-accent-warning' },
  error:   { border: 'border-accent-danger/40',   icon: '⊘', iconColor: 'text-accent-danger' },
}

export function Toast({ tone, title, description, onClose, className }: ToastProps) {
  const cfg = toneConfig[tone]
  return (
    <div className={cn(
      'flex items-start gap-3 bg-bg-elevated border rounded-[10px] px-4 py-3 shadow-md',
      'min-w-[280px] max-w-[380px]',
      cfg.border,
      className,
    )}>
      <span className={cn('text-[15px] flex-shrink-0 mt-px', cfg.iconColor)}>{cfg.icon}</span>
      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-semibold text-text-primary leading-tight">{title}</p>
        {description && (
          <p className="text-[12px] text-text-secondary mt-0.5 leading-snug">{description}</p>
        )}
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="text-text-muted hover:text-text-primary flex-shrink-0 text-[15px] mt-px transition-colors"
        >
          ✕
        </button>
      )}
    </div>
  )
}

// Toast container — fixed bottom-right stack
export function ToastContainer({ children }: { children: ReactNode }) {
  return (
    <div className="fixed bottom-5 right-5 flex flex-col gap-2 z-50">
      {children}
    </div>
  )
}
