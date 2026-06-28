import { forwardRef, InputHTMLAttributes, TextareaHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

// ── Text Input ──────────────────────────────────────────────────────────────

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: boolean
  leftIcon?: ReactNode
  rightIcon?: ReactNode
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ error, leftIcon, rightIcon, className, ...props }, ref) => (
    <div className="relative flex items-center">
      {leftIcon && (
        <span className="absolute left-3 text-text-muted pointer-events-none">{leftIcon}</span>
      )}
      <input
        ref={ref}
        className={cn(
          'w-full bg-bg-elevated border rounded-[6px] px-3 py-2 text-[13px] text-text-primary',
          'placeholder:text-text-muted outline-none transition-colors duration-150',
          'focus:border-accent-primary/50',
          error
            ? 'border-accent-danger/60 focus:border-accent-danger'
            : 'border-border-default',
          leftIcon  && 'pl-9',
          rightIcon && 'pr-9',
          className,
        )}
        {...props}
      />
      {rightIcon && (
        <span className="absolute right-3 text-text-muted pointer-events-none">{rightIcon}</span>
      )}
    </div>
  ),
)
Input.displayName = 'Input'

// ── Textarea ────────────────────────────────────────────────────────────────

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ error, className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        'w-full bg-bg-elevated border rounded-[6px] px-3 py-2 text-[13px] text-text-primary',
        'placeholder:text-text-muted outline-none transition-colors duration-150 resize-none',
        'focus:border-accent-primary/50',
        error
          ? 'border-accent-danger/60 focus:border-accent-danger'
          : 'border-border-default',
        className,
      )}
      {...props}
    />
  ),
)
Textarea.displayName = 'Textarea'

// ── Select ──────────────────────────────────────────────────────────────────

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ error, className, children, ...props }, ref) => (
    <select
      ref={ref}
      className={cn(
        'w-full bg-bg-elevated border rounded-[6px] px-3 py-2 text-[13px] text-text-primary',
        'outline-none transition-colors duration-150 cursor-pointer appearance-none',
        'focus:border-accent-primary/50',
        error
          ? 'border-accent-danger/60 focus:border-accent-danger'
          : 'border-border-default',
        className,
      )}
      {...props}
    >
      {children}
    </select>
  ),
)
Select.displayName = 'Select'
