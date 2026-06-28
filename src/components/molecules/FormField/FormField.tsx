import { ReactNode, useId } from 'react'
import { cn } from '@/lib/utils'

interface FormFieldProps {
  label:       string
  error?:      string
  hint?:       string
  required?:   boolean
  children:    ReactNode
  className?:  string
}

export function FormField({ label, error, hint, required, children, className }: FormFieldProps) {
  const id = useId()
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label
        htmlFor={id}
        className="text-[12px] font-medium text-text-secondary"
      >
        {label}
        {required && <span className="text-accent-danger ml-0.5">*</span>}
      </label>

      {/* Clone children passing the generated id */}
      <div id={id}>
        {children}
      </div>

      {error && (
        <span className="text-[11px] text-accent-danger">{error}</span>
      )}
      {hint && !error && (
        <span className="text-[11px] text-text-muted">{hint}</span>
      )}
    </div>
  )
}
