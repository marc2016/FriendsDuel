import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

const LAMPS_PER_ROW = 11
const LAMP_CHASE_STEP_SECONDS = 0.8

export function StageLights({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      data-testid="stage-lights"
      className={cn(
        'relative rounded-xl border-2 border-gold bg-card shadow-glow-mirrored',
        className,
      )}
    >
      <LampRow className="top-0 -translate-y-1/2" />
      {children}
      <LampRow className="bottom-0 translate-y-1/2" />
    </div>
  )
}

function LampRow({ className }: { className: string }) {
  return (
    <div aria-hidden="true" className={cn('absolute inset-x-3 flex justify-between', className)}>
      {Array.from({ length: LAMPS_PER_ROW }, (_, lamp) => (
        <span
          key={lamp}
          className="lamp motion-safe:animate-lamp-chase"
          style={{ animationDelay: `${-(lamp % 3) * LAMP_CHASE_STEP_SECONDS}s` }}
        />
      ))}
    </div>
  )
}
