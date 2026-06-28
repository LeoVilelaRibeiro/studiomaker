'use client'

import { cn } from '@/lib/utils'
import { KanbanCard } from '@/components/molecules/KanbanCard/KanbanCard'

export interface KanbanColumn {
  id:     string
  title:  string
  cards:  KanbanCardData[]
}

export interface KanbanCardData {
  id:        string
  title:     string
  typeColor?: string
  assignees?: Array<{ initials: string; color?: string }>
  dueDate?:  string
  fileCount?: number
  priority?: 'low' | 'medium' | 'high'
}

interface KanbanBoardProps {
  columns:    KanbanColumn[]
  onCardClick?: (cardId: string, columnId: string) => void
  onAddCard?:   (columnId: string) => void
  className?: string
}

const defaultColumns = ['Briefing', 'Pré-prod', 'Gravação', 'Edição', 'Aprovação', 'Entrega']

export function KanbanBoard({ columns, onCardClick, onAddCard, className }: KanbanBoardProps) {
  return (
    <div className={cn('flex gap-3 overflow-x-auto pb-2 min-h-[400px]', className)}>
      {columns.map(col => (
        <KanbanColumn
          key={col.id}
          column={col}
          onCardClick={(cardId) => onCardClick?.(cardId, col.id)}
          onAddCard={() => onAddCard?.(col.id)}
        />
      ))}
    </div>
  )
}

function KanbanColumn({
  column, onCardClick, onAddCard,
}: {
  column:       KanbanColumn
  onCardClick?: (id: string) => void
  onAddCard?:   () => void
}) {
  return (
    <div className="flex flex-col gap-2 min-w-[220px] flex-shrink-0">
      {/* Column header */}
      <div className="flex items-center justify-between px-1">
        <span className="text-[12px] font-semibold text-text-secondary uppercase tracking-[0.06em]">
          {column.title}
        </span>
        <span className="text-[11px] text-text-muted font-mono">{column.cards.length}</span>
      </div>

      {/* Cards */}
      <div className="flex flex-col gap-2">
        {column.cards.map(card => (
          <KanbanCard
            key={card.id}
            title={card.title}
            typeColor={card.typeColor}
            assignees={card.assignees}
            dueDate={card.dueDate}
            fileCount={card.fileCount}
            priority={card.priority}
            onClick={() => onCardClick?.(card.id)}
          />
        ))}
      </div>

      {/* Add card */}
      {onAddCard && (
        <button
          onClick={onAddCard}
          className="flex items-center gap-1.5 px-2 py-2 text-[12px] text-text-muted hover:text-text-secondary transition-colors rounded-[6px] hover:bg-bg-elevated"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M6 1.5v9M1.5 6h9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          Adicionar tarefa
        </button>
      )}
    </div>
  )
}
