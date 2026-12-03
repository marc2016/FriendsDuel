import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

// The light from the middle keeps a slight tilt: an untilted beam behind an open dialog makes the
// contrast audit of axe give up on the text above it.
const SPOTLIGHTS = [
  'left-[22%] [--spotlight-tilt:-14deg]',
  'left-1/2 [--spotlight-tilt:4deg]',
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
