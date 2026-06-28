import { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface MediaCardProps {
  name:       string
  size:       string     // e.g. "86 MB"
  date:       string     // e.g. "Jun 24"
  version?:   string     // e.g. "v3"
  isVideo?:   boolean
  thumbnail?: string     // URL
  onPlay?:    () => void
  onDownload?: () => void
  onExpand?:  () => void
  onCopy?:    () => void
  className?: string
}

export function MediaCard({
  name, size, date, version, isVideo,
  thumbnail, onPlay, onDownload, onExpand, onCopy,
  className,
}: MediaCardProps) {
  return (
    <div className={cn(
      'group bg-bg-elevated border border-border-subtle rounded-[10px] overflow-hidden',
      'hover:border-border-default transition-all duration-150',
      className,
    )}>
      {/* Thumbnail */}
      <div className="relative aspect-video bg-bg-overlay flex items-center justify-center overflow-hidden">
        {thumbnail ? (
          <img src={thumbnail} alt={name} className="w-full h-full object-cover" />
        ) : (
          <div className="text-text-muted opacity-30">
            {isVideo ? (
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                <path d="M6 8h14l4 4v12H6V8z" stroke="currentColor" strokeWidth="1.5"/>
                <path d="M20 8v4h4" stroke="currentColor" strokeWidth="1.5"/>
              </svg>
            ) : (
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                <rect x="4" y="4" width="24" height="24" rx="2" stroke="currentColor" strokeWidth="1.5"/>
                <circle cx="11" cy="12" r="2.5" stroke="currentColor" strokeWidth="1.3"/>
                <path d="M4 22l7-6 5 4 4-3 8 7" stroke="currentColor" strokeWidth="1.3"/>
              </svg>
            )}
          </div>
        )}

        {/* Version badge */}
        {version && (
          <span className="absolute top-2 left-2 px-1.5 py-0.5 bg-bg-overlay/90 text-[10px] font-bold text-text-secondary rounded-[4px]">
            {version}
          </span>
        )}

        {/* Play button — video only */}
        {isVideo && onPlay && (
          <button
            onClick={onPlay}
            className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <div className="w-10 h-10 rounded-full bg-accent-primary/90 flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M5 3.5L13 8L5 12.5V3.5Z" fill="white"/>
              </svg>
            </div>
          </button>
        )}

        {/* Hover actions */}
        <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {onExpand && (
            <ActionIcon onClick={onExpand} title="Expandir">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M2 2h3M2 2v3M10 2h-3M10 2v3M2 10h3M2 10v-3M10 10h-3M10 10v-3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
              </svg>
            </ActionIcon>
          )}
          {onDownload && (
            <ActionIcon onClick={onDownload} title="Download">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M6 1.5v6M3.5 5L6 7.5 8.5 5M2 9.5h8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </ActionIcon>
          )}
          {onCopy && (
            <ActionIcon onClick={onCopy} title="Copiar link">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <rect x="4" y="4" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.2"/>
                <path d="M1 8V2a1 1 0 011-1h6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
              </svg>
            </ActionIcon>
          )}
        </div>
      </div>

      {/* Metadata */}
      <div className="px-3 py-2.5">
        <p className="text-[12px] font-medium text-text-primary truncate">{name}</p>
        <p className="text-[11px] text-text-muted mt-0.5">{size} · {date}</p>
      </div>
    </div>
  )
}

function ActionIcon({ onClick, title, children }: { onClick: () => void; title: string; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="w-6 h-6 rounded-[4px] bg-bg-overlay/90 flex items-center justify-center text-text-secondary hover:text-text-primary transition-colors"
    >
      {children}
    </button>
  )
}
