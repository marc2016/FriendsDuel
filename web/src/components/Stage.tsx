import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

const SPOTLIGHTS = [
  'left-[22%] [--spotlight-tilt:-14deg]',
  'left-[78%] [--spotlight-tilt:14deg] [animation-direction:alternate-reverse]',
]

export function Stage({ children, sweeping = false }: { children: ReactNode; sweeping?: boolean }) {
  return (
    <div data-testid="stage" className="stage relative isolate min-h-dvh">
      <div aria-hidden="true" className="stage-backdrop">
        {SPOTLIGHTS.map((placement) => (
          <span
            key={placement}
            data-testid="spotlight"
            className={cn(
              'spotlight',
              sweeping && 'motion-safe:animate-spotlight-sweep',
              placement,
            )}
          />
        ))}
        <span data-testid="stage-floor" className="stage-floor" />
      </div>
      {children}
    </div>
  )
}
