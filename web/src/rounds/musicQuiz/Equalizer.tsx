import type { CSSProperties } from 'react'
import { cn } from '@/lib/utils'

const BARS = [0.5, 0.9, 0.65, 1, 0.75, 0.4, 0.85, 0.6, 0.95, 0.55, 0.8, 0.45]

/** Pixel bars that jump while a snippet plays and lie low otherwise. */
export function Equalizer({ active, className }: { active: boolean; className?: string }) {
  return (
    <div
      aria-hidden="true"
      data-testid="equalizer"
      data-active={active}
      className={cn('flex items-end justify-center gap-[6%]', className)}
    >
      {BARS.map((height, index) => (
        <span
          key={index}
          style={
            {
              height: `${Math.round(height * 100)}%`,
              '--equalizer-delay': `${-index * 170}ms`,
            } as CSSProperties
          }
          className={cn(
            'w-[5%] origin-bottom bg-gold shadow-[0_0_0.6em_var(--glow)]',
            active ? 'motion-safe:animate-equalizer' : 'scale-y-[0.12] opacity-60',
            index % 3 === 1 && 'bg-team-blue',
            index % 3 === 2 && 'bg-team-red',
          )}
        />
      ))}
    </div>
  )
}
