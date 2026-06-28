'use client'

import { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { NavItem, NavSectionLabel } from '@/components/molecules/NavItem/NavItem'
import { UserAvatar } from '@/components/atoms/Avatar/Avatar'

// LogoMark — the 4-square StudioMaker icon
function LogoMark() {
  return (
    <div className="w-7 h-7 rounded-[7px] bg-accent-primary flex items-center justify-center flex-shrink-0">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M2 3C2 2.44772 2.44772 2 3 2H7C7.55228 2 8 2.44772 8 3V7C8 7.55228 7.55228 8 7 8H3C2.44772 8 2 7.55228 2 7V3Z" fill="white"/>
        <path d="M9 3C9 2.44772 9.44772 2 10 2H13C13.5523 2 14 2.44772 14 3V6C14 6.55228 13.5523 7 13 7H10C9.44772 7 9 6.55228 9 6V3Z" fill="white" opacity="0.6"/>
        <path d="M2 10C2 9.44772 2.44772 9 3 9H6C6.55228 9 7 9.44772 7 10V13C7 13.5523 6.55228 14 6 14H3C2.44772 14 2 13.5523 2 13V10Z" fill="white" opacity="0.6"/>
        <path d="M9 9C9 8.44772 9.44772 8 10 8H13C13.5523 8 14 8.44772 14 9V13C14 13.5523 13.5523 14 13 14H10C9.44772 14 9 13.5523 9 13V9Z" fill="white" opacity="0.3"/>
      </svg>
    </div>
  )
}

export interface NavGroup {
  label?:  string
  items:   Array<{
    id:     string
    label:  string
    icon:   ReactNode
    badge?: string | number
    badgeTone?: 'primary' | 'danger'
  }>
}

interface SidebarProps {
  navGroups:    NavGroup[]
  activeItemId: string
  onNavigate:   (id: string) => void
  user: {
    name:     string
    role:     string
    initials: string
  }
  onUserClick?: () => void
  onSettings?:  () => void
  className?:   string
}

export function Sidebar({
  navGroups, activeItemId, onNavigate,
  user, onUserClick, onSettings, className,
}: SidebarProps) {
  return (
    <aside className={cn(
      'w-[240px] flex-shrink-0 bg-bg-surface border-r border-border-default',
      'flex flex-col overflow-hidden',
      className,
    )}>
      {/* Logo */}
      <div className="h-[60px] flex items-center gap-2.5 px-5 border-b border-border-default flex-shrink-0">
        <LogoMark />
        <span className="text-[15px] font-bold text-text-primary tracking-[-0.3px]">StudioMaker</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2.5 py-3 overflow-y-auto flex flex-col gap-0.5 scrollbar-thin">
        {navGroups.map((group, gi) => (
          <div key={gi}>
            {group.label && (
              <NavSectionLabel>{group.label}</NavSectionLabel>
            )}
            {group.items.map(item => (
              <NavItem
                key={item.id}
                icon={item.icon}
                label={item.label}
                active={activeItemId === item.id}
                badge={item.badge}
                badgeTone={item.badgeTone}
                onClick={() => onNavigate(item.id)}
              />
            ))}
          </div>
        ))}
      </nav>

      {/* User row */}
      <div
        className="px-3.5 py-3 border-t border-border-default flex items-center gap-2.5 cursor-pointer hover:bg-bg-elevated transition-colors"
        onClick={onUserClick}
      >
        <UserAvatar initials={user.initials} />
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-semibold text-text-primary truncate">{user.name}</p>
          <p className="text-[11px] text-text-muted">{user.role}</p>
        </div>
        {onSettings && (
          <button
            onClick={(e) => { e.stopPropagation(); onSettings?.() }}
            className="text-text-muted hover:text-text-primary transition-colors p-1 rounded"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M5.5 10L8.5 7L5.5 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        )}
      </div>
    </aside>
  )
}
