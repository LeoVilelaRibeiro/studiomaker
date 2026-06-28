'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'

const DAYS_OF_WEEK = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

const PLATFORM_STYLES: Record<string, { label: string; color: string }> = {
  instagram: { label: 'IG',  color: '#E1306C' },
  tiktok:    { label: 'TK',  color: '#69C9D0' },
  linkedin:  { label: 'LI',  color: '#0077B5' },
  youtube:   { label: 'YT',  color: '#FF0000' },
}

export interface CalendarEntry {
  id:        string
  title:     string
  platform:  keyof typeof PLATFORM_STYLES
  date:      string  // ISO yyyy-mm-dd
  status?:   'draft' | 'scheduled' | 'published'
}

type PlatformFilter = keyof typeof PLATFORM_STYLES | 'all'

interface EditorialCalendarProps {
  year:       number
  month:      number   // 0-indexed (0 = Jan)
  entries:    CalendarEntry[]
  onDayClick?:   (dateStr: string) => void
  onEntryClick?: (entry: CalendarEntry) => void
  className?: string
}

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate()
}

function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay()
}

function padDate(n: number) {
  return String(n).padStart(2, '0')
}

export function EditorialCalendar({
  year, month, entries, onDayClick, onEntryClick, className,
}: EditorialCalendarProps) {
  const [filter, setFilter] = useState<PlatformFilter>('all')

  const daysInMonth = getDaysInMonth(year, month)
  const firstDay    = getFirstDayOfMonth(year, month)

  const filteredEntries = filter === 'all'
    ? entries
    : entries.filter(e => e.platform === filter)

  const entriesByDate: Record<string, CalendarEntry[]> = {}
  for (const entry of filteredEntries) {
    if (!entriesByDate[entry.date]) entriesByDate[entry.date] = []
    entriesByDate[entry.date].push(entry)
  }

  const monthName = new Date(year, month, 1).toLocaleString('pt-BR', { month: 'long', year: 'numeric' })

  const cells: Array<{ day: number | null; dateStr: string | null }> = []
  for (let i = 0; i < firstDay; i++) cells.push({ day: null, dateStr: null })
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d, dateStr: `${year}-${padDate(month + 1)}-${padDate(d)}` })
  }

  const today = new Date().toISOString().slice(0, 10)

  return (
    <div className={cn('bg-bg-surface border border-border-default rounded-[14px] overflow-hidden', className)}>
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-border-default">
        <span className="text-[15px] font-bold text-text-primary capitalize">{monthName}</span>

        {/* Platform filters */}
        <div className="flex gap-1.5">
          <FilterChip label="Todos" active={filter === 'all'} onClick={() => setFilter('all')} />
          {(Object.keys(PLATFORM_STYLES) as PlatformFilter[]).map(p => (
            <FilterChip
              key={p}
              label={PLATFORM_STYLES[p as keyof typeof PLATFORM_STYLES].label}
              color={PLATFORM_STYLES[p as keyof typeof PLATFORM_STYLES].color}
              active={filter === p}
              onClick={() => setFilter(p)}
            />
          ))}
        </div>
      </div>

      {/* Day-of-week headers */}
      <div className="grid grid-cols-7 bg-bg-elevated">
        {DAYS_OF_WEEK.map(d => (
          <div key={d} className="py-2 text-center text-[11px] font-semibold uppercase tracking-[0.06em] text-text-muted">
            {d}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 border-t border-border-default">
        {cells.map((cell, idx) => {
          const dayEntries = cell.dateStr ? (entriesByDate[cell.dateStr] ?? []) : []
          const isToday    = cell.dateStr === today
          return (
            <div
              key={idx}
              className={cn(
                'min-h-[80px] p-1.5 border-b border-r border-border-subtle cursor-pointer transition-colors',
                cell.day
                  ? 'hover:bg-bg-elevated/70'
                  : 'bg-bg-overlay/30 pointer-events-none',
              )}
              onClick={() => cell.dateStr && onDayClick?.(cell.dateStr)}
            >
              {cell.day && (
                <>
                  <span className={cn(
                    'text-[12px] font-semibold flex items-center justify-center w-6 h-6 rounded-full mb-1',
                    isToday
                      ? 'bg-accent-primary text-white'
                      : 'text-text-secondary hover:text-text-primary',
                  )}>
                    {cell.day}
                  </span>
                  <div className="flex flex-col gap-0.5">
                    {dayEntries.slice(0, 3).map(entry => (
                      <button
                        key={entry.id}
                        onClick={(e) => { e.stopPropagation(); onEntryClick?.(entry) }}
                        className="w-full text-left flex items-center gap-1 px-1 py-0.5 rounded-[3px] hover:bg-white/5 transition-colors"
                      >
                        <span
                          className="flex-shrink-0 w-1.5 h-1.5 rounded-full"
                          style={{ background: PLATFORM_STYLES[entry.platform].color }}
                        />
                        <span className="text-[10px] text-text-secondary truncate">{entry.title}</span>
                      </button>
                    ))}
                    {dayEntries.length > 3 && (
                      <span className="text-[10px] text-text-muted pl-1">+{dayEntries.length - 3}</span>
                    )}
                  </div>
                </>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function FilterChip({
  label, color, active, onClick,
}: {
  label:   string
  color?:  string
  active:  boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'px-2.5 py-1 rounded-[6px] text-[11px] font-semibold transition-colors',
        active
          ? 'bg-bg-elevated border border-border-strong text-text-primary'
          : 'text-text-muted hover:text-text-secondary',
      )}
      style={active && color ? { color } : undefined}
    >
      {label}
    </button>
  )
}
