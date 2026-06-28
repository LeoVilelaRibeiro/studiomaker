import { cn } from '@/lib/utils'
import { ElementType, ReactNode } from 'react'

type TextVariant =
  | 'display'    // 48px
  | 'h1'         // 36px
  | 'h2'         // 28px
  | 'h3'         // 22px
  | 'subtitle'   // 18px
  | 'body'       // 15px  leading-relaxed
  | 'label'      // 13px
  | 'micro'      // 11px  uppercase tracking

type TextColor = 'primary' | 'secondary' | 'muted' | 'accent' | 'success' | 'warning' | 'danger'

interface TextProps {
  as?:       ElementType
  variant?:  TextVariant
  color?:    TextColor
  mono?:     boolean
  children:  ReactNode
  className?: string
}

const variantStyles: Record<TextVariant, string> = {
  display:  'text-[48px] font-bold tracking-[-0.03em] leading-none',
  h1:       'text-[36px] font-bold tracking-[-0.02em] leading-tight',
  h2:       'text-[28px] font-bold tracking-[-0.015em] leading-snug',
  h3:       'text-[22px] font-semibold leading-snug',
  subtitle: 'text-[18px] font-semibold leading-snug',
  body:     'text-[15px] font-normal leading-[1.6]',
  label:    'text-[13px] font-medium leading-normal',
  micro:    'text-[11px] font-semibold uppercase tracking-[0.06em] leading-normal',
}

const colorStyles: Record<TextColor, string> = {
  primary:   'text-text-primary',
  secondary: 'text-text-secondary',
  muted:     'text-text-muted',
  accent:    'text-accent-primary',
  success:   'text-accent-success',
  warning:   'text-accent-warning',
  danger:    'text-accent-danger',
}

const defaultElement: Record<TextVariant, ElementType> = {
  display:  'h1',
  h1:       'h1',
  h2:       'h2',
  h3:       'h3',
  subtitle: 'p',
  body:     'p',
  label:    'span',
  micro:    'span',
}

export function Text({
  as,
  variant = 'body',
  color = 'primary',
  mono = false,
  className,
  children,
}: TextProps) {
  const Tag = as ?? defaultElement[variant]
  return (
    <Tag
      className={cn(
        variantStyles[variant],
        colorStyles[color],
        mono && 'font-mono',
        className,
      )}
    >
      {children}
    </Tag>
  )
}

// MonoValue — for KPIs, amounts, file sizes, timestamps
export function MonoValue({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn('font-mono font-semibold text-text-primary', className)}>
      {children}
    </span>
  )
}

// SectionLabel — uppercase micro text used above content sections
export function SectionLabel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn('text-[13px] font-bold uppercase tracking-[0.02em] text-text-secondary', className)}>
      {children}
    </span>
  )
}
