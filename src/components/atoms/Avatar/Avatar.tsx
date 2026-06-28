import { cn } from '@/lib/utils'

interface AvatarProps {
  initials: string
  color?:   string   // hex background — assigned per client/user
  size?:    'xs' | 'sm' | 'md' | 'lg'
  shape?:   'circle' | 'rounded'
  className?: string
}

const sizeStyles = {
  xs: 'w-6  h-6  text-[9px]',
  sm: 'w-8  h-8  text-[11px]',
  md: 'w-9  h-9  text-[12px]',
  lg: 'w-10 h-10 text-[13px]',
}

const shapeStyles = {
  circle:  'rounded-full',
  rounded: 'rounded-[7px]',
}

// Deterministic color from a string — used when no explicit color is provided
function colorFromString(str: string): string {
  const palette = ['#7C5CFC', '#00D4AA', '#F59E0B', '#EF4444', '#34D399', '#60A5FA', '#F472B6']
  let hash = 0
  for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash)
  return palette[Math.abs(hash) % palette.length]
}

export function Avatar({ initials, color, size = 'sm', shape = 'circle', className }: AvatarProps) {
  const bg = color ?? colorFromString(initials)
  return (
    <div
      className={cn(
        'flex items-center justify-center flex-shrink-0 font-bold text-white',
        sizeStyles[size],
        shapeStyles[shape],
        className,
      )}
      style={{ background: bg }}
    >
      {initials.slice(0, 2).toUpperCase()}
    </div>
  )
}

// Gradient avatar — used for the logged-in user in the sidebar
export function UserAvatar({ initials, className }: { initials: string; className?: string }) {
  return (
    <div
      className={cn('w-8 h-8 rounded-full flex items-center justify-center text-[12px] font-bold text-white flex-shrink-0', className)}
      style={{ background: 'linear-gradient(135deg, #7C5CFC, #9B7DFF)' }}
    >
      {initials.slice(0, 2).toUpperCase()}
    </div>
  )
}
