import { cn } from '@/lib/utils'
import { Avatar } from '@/components/atoms/Avatar/Avatar'
import { MiniProgressBar } from '@/components/atoms/ProgressBar/ProgressBar'

const STAGES = ['Briefing', 'Pré-prod', 'Gravação', 'Edição', 'Aprovação', 'Entregue'] as const
type Stage = typeof STAGES[number]

export interface PipelineProject {
  id:        string
  initials:  string
  color:     string
  name:      string
  deadline:  string
  isLate?:   boolean
  isDone?:   boolean
  stage:     Stage
  progress:  number  // 0–100
}

interface ProjectPipelineProps {
  projects:   PipelineProject[]
  onRowClick?: (id: string) => void
  className?: string
}

export function ProjectPipeline({ projects, onRowClick, className }: ProjectPipelineProps) {
  return (
    <div className={cn('bg-bg-surface border border-border-default rounded-[14px] overflow-hidden', className)}>
      {/* Stage headers */}
      <div
        className="grid border-b border-border-default bg-bg-elevated px-[18px]"
        style={{ gridTemplateColumns: '260px repeat(6, 1fr)' }}
      >
        <div className="py-2.5 px-3 text-[11px] font-semibold uppercase tracking-[0.06em] text-text-muted">Projeto</div>
        {STAGES.map(s => (
          <div key={s} className="py-2.5 px-3 text-[11px] font-semibold uppercase tracking-[0.06em] text-text-muted">
            {s}
          </div>
        ))}
      </div>

      {/* Rows */}
      {projects.map(p => (
        <PipelineRow
          key={p.id}
          project={p}
          onClick={() => onRowClick?.(p.id)}
        />
      ))}
    </div>
  )
}

function PipelineRow({ project: p, onClick }: { project: PipelineProject; onClick?: () => void }) {
  const activeIdx = STAGES.indexOf(p.stage)
  return (
    <div
      className="grid border-b border-border-subtle last:border-0 px-[18px] items-center hover:bg-white/[0.02] cursor-pointer transition-colors"
      style={{ gridTemplateColumns: '260px repeat(6, 1fr)' }}
      onClick={onClick}
    >
      {/* Project info */}
      <div className="flex items-center gap-2.5 py-3 pr-3">
        <Avatar initials={p.initials} color={p.color} size="sm" shape="rounded" />
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-text-primary truncate">{p.name}</p>
          <p className={cn(
            'text-[11px] mt-0.5',
            p.isLate ? 'text-accent-danger' : p.isDone ? 'text-accent-success' : 'text-text-muted',
          )}>
            {p.deadline}
          </p>
        </div>
      </div>

      {/* Stage cells */}
      {STAGES.map((s, i) => {
        const isActive = i === activeIdx
        const isPast   = i < activeIdx
        return (
          <div key={s} className="px-3 py-3">
            {isActive ? (
              <div className="flex flex-col gap-1">
                <MiniProgressBar value={p.progress} color={p.color} />
                <span className="text-[11px] font-mono text-text-muted">{p.progress}%</span>
              </div>
            ) : isPast ? (
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <circle cx="7" cy="7" r="6" fill={p.color} opacity="0.2"/>
                <path d="M4.5 7L6.5 9L9.5 5" stroke={p.color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            ) : (
              <span className="block w-5 h-0.5 rounded-full bg-white/[0.08]" />
            )}
          </div>
        )
      })}
    </div>
  )
}
