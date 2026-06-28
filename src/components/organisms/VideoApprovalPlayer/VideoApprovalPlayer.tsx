'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/atoms/Button/Button'
import { StatusBadge } from '@/components/atoms/Badge/Badge'
import { StatusKey } from '@/lib/tokens'

export interface VideoVersion {
  id:     string
  label:  string   // "v1", "v2", "v3"
  status: StatusKey
  date:   string
  note?:  string
}

export interface ApprovalComment {
  id:        string
  who:       { initials: string; name: string; color?: string }
  timestamp: string  // e.g. "0:14"
  text:      string
  createdAt: string
}

type RevisionType = 'timing' | 'color' | 'overlay_text' | 'audio'

interface VideoApprovalPlayerProps {
  videoUrl:     string
  versions:     VideoVersion[]
  activeVersion: string
  comments:     ApprovalComment[]
  onApprove:    () => void
  onRequestChanges: (types: RevisionType[], comment: string) => void
  roundCurrent: number
  roundMax:     number
  className?:   string
}

const REVISION_LABELS: Record<RevisionType, string> = {
  timing:       'Timing',
  color:        'Color grade',
  overlay_text: 'Texto sobreposto',
  audio:        'Áudio',
}

export function VideoApprovalPlayer({
  videoUrl, versions, activeVersion, comments,
  onApprove, onRequestChanges,
  roundCurrent, roundMax,
  className,
}: VideoApprovalPlayerProps) {
  const [mode, setMode] = useState<'view' | 'request'>('view')
  const [revTypes, setRevTypes] = useState<RevisionType[]>([])
  const [comment, setComment]   = useState('')

  const toggleType = (t: RevisionType) =>
    setRevTypes(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t])

  const handleSubmit = () => {
    onRequestChanges(revTypes, comment)
    setMode('view')
    setRevTypes([])
    setComment('')
  }

  return (
    <div className={cn('flex gap-4', className)}>
      {/* Left — video + versions */}
      <div className="flex-1 flex flex-col gap-3">
        {/* Player */}
        <div className="bg-black rounded-[14px] overflow-hidden aspect-video flex items-center justify-center relative">
          <video
            src={videoUrl}
            controls
            className="w-full h-full object-contain"
          />
        </div>

        {/* Version tabs */}
        <div className="flex gap-2">
          {versions.map(v => (
            <button
              key={v.id}
              className={cn(
                'flex items-center gap-2 px-3 py-2 rounded-[8px] text-[12px] font-medium transition-colors',
                activeVersion === v.id
                  ? 'bg-bg-elevated border border-border-default text-text-primary'
                  : 'text-text-secondary hover:text-text-primary hover:bg-bg-elevated/50',
              )}
            >
              <span className="font-mono">{v.label}</span>
              <StatusBadge status={v.status} />
              <span className="text-[11px] text-text-muted">{v.date}</span>
              {v.note && <span className="text-text-muted">· {v.note}</span>}
            </button>
          ))}
        </div>

        {/* Revision request form */}
        {mode === 'request' && (
          <div className="bg-bg-elevated border border-border-default rounded-[10px] p-4 flex flex-col gap-3">
            <p className="text-[13px] font-semibold text-text-primary">Solicitar mudanças</p>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(REVISION_LABELS) as RevisionType[]).map(t => (
                <button
                  key={t}
                  onClick={() => toggleType(t)}
                  className={cn(
                    'px-3 py-1.5 rounded-[6px] text-[12px] font-medium border transition-colors',
                    revTypes.includes(t)
                      ? 'bg-accent-primary/20 border-accent-primary/50 text-accent-primary'
                      : 'bg-transparent border-border-default text-text-secondary hover:text-text-primary',
                  )}
                >
                  {REVISION_LABELS[t]}
                </button>
              ))}
            </div>
            <textarea
              value={comment}
              onChange={e => setComment(e.target.value)}
              placeholder="Descreva as mudanças necessárias…"
              rows={3}
              className="bg-bg-overlay border border-border-default rounded-[6px] px-3 py-2 text-[13px] text-text-primary placeholder:text-text-muted outline-none resize-none focus:border-accent-primary/50"
            />
            <div className="flex gap-2 justify-end">
              <Button variant="secondary" size="sm" onClick={() => setMode('view')}>Cancelar</Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleSubmit}
                disabled={!comment.trim()}
              >
                Enviar mudanças
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Right — comments + actions */}
      <div className="w-[280px] flex-shrink-0 flex flex-col gap-3">
        {/* Round indicator */}
        <div className="bg-bg-elevated rounded-[10px] px-3 py-2.5 flex items-center justify-between">
          <span className="text-[12px] text-text-secondary">Round de revisão</span>
          <span className={cn(
            'text-[13px] font-mono font-bold',
            roundCurrent >= roundMax ? 'text-accent-danger' : 'text-text-primary',
          )}>
            {roundCurrent} / {roundMax}
          </span>
        </div>

        {/* Comments */}
        <div className="flex-1 bg-bg-surface border border-border-default rounded-[10px] flex flex-col overflow-hidden">
          <div className="px-4 py-3 border-b border-border-default">
            <span className="text-[12px] font-semibold text-text-secondary uppercase tracking-[0.04em]">Comentários</span>
          </div>
          <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-3">
            {comments.map(c => (
              <div key={c.id} className="flex gap-2.5">
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0"
                  style={{ background: c.who.color ?? '#7C5CFC' }}
                >
                  {c.who.initials}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-[12px] font-semibold text-text-primary">{c.who.name}</span>
                    {c.timestamp && (
                      <span className="text-[10px] font-mono text-accent-primary">{c.timestamp}</span>
                    )}
                    <span className="text-[10px] text-text-muted ml-auto">{c.createdAt}</span>
                  </div>
                  <p className="text-[12px] text-text-secondary leading-snug mt-0.5">{c.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action buttons */}
        {mode === 'view' && (
          <div className="flex flex-col gap-2">
            <Button
              variant="secondary"
              size="md"
              onClick={() => setMode('request')}
              className="w-full"
            >
              Solicitar mudanças
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={onApprove}
              className="w-full !bg-accent-secondary hover:!bg-[#00bfa0]"
            >
              Aprovar ✓
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
