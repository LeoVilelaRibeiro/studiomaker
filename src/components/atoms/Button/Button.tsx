import { forwardRef, ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type ButtonVariant = 'primary' | 'secondary' | 'destructive' | 'icon'
export type ButtonSize    = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?:    ButtonSize
  children: ReactNode
  loading?: boolean
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:     'bg-accent-primary text-white hover:bg-accent-hover border-transparent',
  secondary:   'bg-transparent text-text-primary border-border-default hover:bg-bg-elevated hover:border-border-strong',
  destructive: 'bg-transparent text-accent-danger border-accent-danger/40 hover:bg-accent-danger/10',
  icon:        'bg-bg-elevated text-text-secondary border-border-default hover:bg-bg-overlay hover:text-text-primary',
}

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'h-8  px-3 text-xs  gap-1.5',
  md: 'h-10 px-4 text-sm  gap-2',
  lg: 'h-12 px-5 text-base gap-2',
}

const iconSizeStyles: Record<ButtonSize, string> = {
  sm: 'h-8  w-8',
  md: 'h-10 w-10',
  lg: 'h-12 w-12',
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', className, children, loading, disabled, ...props }, ref) => {
    const isIcon = variant === 'icon'

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          'inline-flex items-center justify-center font-semibold rounded-[6px] border',
          'transition-all duration-150 cursor-pointer select-none',
          'disabled:opacity-40 disabled:cursor-not-allowed',
          variantStyles[variant],
          isIcon ? iconSizeStyles[size] : sizeStyles[size],
          className,
        )}
        {...props}
      >
        {loading ? <Spinner /> : children}
      </button>
    )
  },
)

Button.displayName = 'Button'

function Spinner() {
  return (
    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
    </svg>
  )
}
