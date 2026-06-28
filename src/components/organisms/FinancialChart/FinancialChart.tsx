'use client'

import { cn } from '@/lib/utils'

export interface FinancialMonth {
  label:    string   // "Jan", "Fev", …
  revenue:  number
  cost:     number
}

interface SparkPoint { value: number }

export interface FinancialKpi {
  label:    string
  value:    string
  delta?:   string
  tone?:    'success' | 'danger' | 'warn' | 'neutral'
  spark?:   SparkPoint[]
}

interface FinancialChartProps {
  months:   FinancialMonth[]
  kpis:     FinancialKpi[]
  className?: string
}

function formatBRL(n: number) {
  return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
}

const TONE_COLORS = {
  success: '#34D399',
  danger:  '#EF4444',
  warn:    '#F59E0B',
  neutral: '#9896A8',
}

export function FinancialChart({ months, kpis, className }: FinancialChartProps) {
  const maxVal = Math.max(...months.flatMap(m => [m.revenue, m.cost]), 1)

  return (
    <div className={cn('flex flex-col gap-4', className)}>
      {/* KPI row */}
      <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${kpis.length}, 1fr)` }}>
        {kpis.map((kpi, i) => (
          <KpiMini key={i} kpi={kpi} />
        ))}
      </div>

      {/* Bar chart */}
      <div className="bg-bg-surface border border-border-default rounded-[14px] p-5">
        <div className="flex items-center gap-4 mb-5">
          <Legend color="#7C5CFC" label="Receita" />
          <Legend color="#00D4AA" label="Custo" />
        </div>

        <div className="flex items-end gap-3 h-[160px]">
          {months.map((m, i) => {
            const rH = Math.round((m.revenue / maxVal) * 140)
            const cH = Math.round((m.cost / maxVal) * 140)
            return (
              <div key={i} className="flex-1 flex flex-col items-center gap-1 group">
                {/* Bars */}
                <div className="flex items-end gap-0.5 w-full justify-center" style={{ height: 140 }}>
                  <div
                    className="w-[45%] rounded-t-[4px] transition-opacity group-hover:opacity-100 opacity-85"
                    style={{ height: rH, background: '#7C5CFC' }}
                    title={formatBRL(m.revenue)}
                  />
                  <div
                    className="w-[45%] rounded-t-[4px] transition-opacity group-hover:opacity-100 opacity-85"
                    style={{ height: cH, background: '#00D4AA' }}
                    title={formatBRL(m.cost)}
                  />
                </div>
                {/* Month label */}
                <span className="text-[10px] text-text-muted font-medium">{m.label}</span>
              </div>
            )
          })}
        </div>

        {/* Y-axis labels (right side) */}
        <div className="flex justify-end mt-2">
          <span className="text-[10px] text-text-muted">{formatBRL(maxVal)}</span>
        </div>
      </div>
    </div>
  )
}

function KpiMini({ kpi }: { kpi: FinancialKpi }) {
  const tone  = kpi.tone ?? 'neutral'
  const color = TONE_COLORS[tone]
  const sparkH = 28

  return (
    <div className="bg-bg-surface border border-border-default rounded-[12px] px-4 py-3 flex flex-col gap-1.5">
      <span className="text-[11px] font-semibold text-text-muted uppercase tracking-[0.05em]">{kpi.label}</span>
      <div className="flex items-end justify-between">
        <div>
          <span className="text-[20px] font-bold text-text-primary leading-none">{kpi.value}</span>
          {kpi.delta && (
            <span
              className="ml-2 text-[12px] font-semibold"
              style={{ color }}
            >
              {kpi.delta}
            </span>
          )}
        </div>
        {kpi.spark && kpi.spark.length > 1 && (
          <MiniSparkline points={kpi.spark} color={color} height={sparkH} />
        )}
      </div>
    </div>
  )
}

function MiniSparkline({
  points, color, height,
}: {
  points: SparkPoint[]
  color:  string
  height: number
}) {
  const width  = 56
  const max    = Math.max(...points.map(p => p.value), 1)
  const min    = Math.min(...points.map(p => p.value))
  const range  = max - min || 1
  const step   = width / (points.length - 1)

  const coords = points.map((p, i) => {
    const x = i * step
    const y = height - ((p.value - min) / range) * (height - 4) - 2
    return `${x},${y}`
  })

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} fill="none">
      <polyline
        points={coords.join(' ')}
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        opacity="0.85"
      />
    </svg>
  )
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="w-2.5 h-2.5 rounded-[2px]" style={{ background: color }} />
      <span className="text-[11px] text-text-secondary">{label}</span>
    </div>
  )
}
