'use client'

import { InputHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface SearchBarProps extends InputHTMLAttributes<HTMLInputElement> {
  className?: string
}

export const SearchBar = forwardRef<HTMLInputElement, SearchBarProps>(
  ({ className, ...props }, ref) => (
    <div className={cn('relative flex-1 max-w-[360px]', className)}>
      <svg
        className="absolute left-2.5 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none"
        width="14" height="14" viewBox="0 0 14 14" fill="none"
      >
        <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M9.5 9.5L12 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
      <input
        ref={ref}
        type="search"
        className={cn(
          'w-full bg-bg-elevated border border-border-default rounded-[6px]',
          'pl-9 pr-3 py-[7px] text-[13px] text-text-primary',
          'placeholder:text-text-muted outline-none transition-colors duration-150',
          'focus:border-accent-primary/50',
        )}
        {...props}
      />
    </div>
  ),
)
SearchBar.displayName = 'SearchBar'
