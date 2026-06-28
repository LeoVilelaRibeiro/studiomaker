import { cn } from '@/lib/utils'

export type PipelineStep = {
  id:    string
  label: string
}

interface StatusPipelineProps {
  steps:       PipelineStep[]
  currentStep: string   // id of active step
  className?:  string
}

export function StatusPipeline({ steps, currentStep, className }: StatusPipelineProps) {
  const activeIdx = steps.findIndex(s => s.id === currentStep)

  return (
    <div className={cn('flex items-center gap-0', className)}>
      {steps.map((step, i) => {
        const isPast   = i < activeIdx
        const isActive = i === activeIdx
        return (
          <div key={step.id} className="flex items-center">
            {/* Connector line (not before first) */}
            {i > 0 && (
              <div className={cn(
                'h-px w-8',
                isPast || isActive ? 'bg-accent-primary/60' : 'bg-border-default',
              )} />
            )}

            {/* Step dot + label */}
            <div className="flex flex-col items-center gap-1">
              <div className={cn(
                'w-6 h-6 rounded-full flex items-center justify-center transition-colors',
                isPast
                  ? 'bg-accent-primary/20 border border-accent-primary/40'
                  : isActive
                    ? 'bg-accent-primary border border-accent-primary'
                    : 'bg-transparent border border-border-default',
              )}>
                {isPast ? (
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                    <path d="M2 5l2.5 2.5L8 3" stroke="#7C5CFC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                ) : isActive ? (
                  <span className="w-2 h-2 rounded-full bg-white" />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-border-default" />
                )}
              </div>
              <span className={cn(
                'text-[10px] font-medium whitespace-nowrap',
                isActive ? 'text-text-primary' : isPast ? 'text-accent-primary' : 'text-text-muted',
              )}>
                {step.label}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
