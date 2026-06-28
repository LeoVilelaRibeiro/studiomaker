import { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface PortalLayoutProps {
  agencyName?: string
  logoUrl?:    string
  children:    ReactNode
  className?:  string
}

function LogoMark() {
  return (
    <div className="w-6 h-6 rounded-[6px] bg-accent-primary flex items-center justify-center">
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
        <path d="M2 3C2 2.44772 2.44772 2 3 2H7C7.55228 2 8 2.44772 8 3V7C8 7.55228 7.55228 8 7 8H3C2.44772 8 2 7.55228 2 7V3Z" fill="white"/>
        <path d="M9 3C9 2.44772 9.44772 2 10 2H13C13.5523 2 14 2.44772 14 3V6C14 6.55228 13.5523 7 13 7H10C9.44772 7 9 6.55228 9 6V3Z" fill="white" opacity="0.6"/>
        <path d="M2 10C2 9.44772 2.44772 9 3 9H6C6.55228 9 7 9.44772 7 10V13C7 13.5523 6.55228 14 6 14H3C2.44772 14 2 13.5523 2 13V10Z" fill="white" opacity="0.6"/>
        <path d="M9 9C9 8.44772 9.44772 8 10 8H13C13.5523 8 14 8.44772 14 9V13C14 13.5523 13.5523 14 13 14H10C9.44772 14 9 13.5523 9 13V9Z" fill="white" opacity="0.3"/>
      </svg>
    </div>
  )
}

export function PortalLayout({ agencyName = 'StudioMaker', logoUrl, children, className }: PortalLayoutProps) {
  return (
    <div className={cn(
      'min-h-screen bg-bg-primary flex flex-col',
      className,
    )}>
      {/* Minimal header */}
      <header className="h-[56px] flex items-center px-6 border-b border-border-default bg-bg-surface flex-shrink-0">
        {logoUrl ? (
          <img src={logoUrl} alt={agencyName} className="h-7 object-contain" />
        ) : (
          <div className="flex items-center gap-2">
            <LogoMark />
            <span className="text-[14px] font-semibold text-text-primary">{agencyName}</span>
          </div>
        )}

        <div className="ml-auto">
          <span className="text-[11px] text-text-muted font-medium">Portal do Cliente</span>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 w-full max-w-[960px] mx-auto px-6 py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="py-4 border-t border-border-default text-center">
        <span className="text-[11px] text-text-muted">
          Powered by <span className="text-accent-primary">StudioMaker</span>
        </span>
      </footer>
    </div>
  )
}
