import type { ReactNode } from 'react'
import { useOnTelevision } from '@/lib/television'
import { cn } from '@/lib/utils'

/**
 * The question on the wall of the own screen; once it is answered, the result has the room. A phone
 * leaves it to the television, if there is one.
 */
export function OwnQuestion({ children, revealed }: { children: ReactNode; revealed: boolean }) {
  if (useOnTelevision()) return null
  return (
    <h2
      className={cn(
        'text-center wrap-anywhere',
        revealed
          ? 'text-lg text-muted-foreground md:text-xl'
          : 'text-2xl leading-tight font-bold md:text-4xl xl:text-5xl',
      )}
    >
      {children}
    </h2>
  )
}

/** What the player has sent in, framed on the wall of the own screen. */
export function OwnAnswer({ label, children }: { label: string; children: ReactNode }) {
  return (
    <p className="border-3 border-gold px-3 py-2 text-center md:mx-auto md:flex md:items-baseline md:gap-4 md:px-6 md:py-3">
      <span className="block text-muted-foreground">{label}: </span>
      <strong className="block font-display text-3xl leading-tight wrap-anywhere text-gold">
        {children}
      </strong>
    </p>
  )
}
