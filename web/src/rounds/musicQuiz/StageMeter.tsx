import { cn } from '@/lib/utils'
import { STAGE_POINTS, STAGE_SECONDS } from '@/rounds/musicQuiz/texts'

/** The four stages of a song: seconds and points, the current one lit. */
export function StageMeter({ stage, className }: { stage: number; className?: string }) {
  return (
    <ol aria-label="Stufen" className={cn('grid grid-cols-4 gap-[0.4em]', className)}>
      {STAGE_SECONDS.map((seconds, index) => {
        const current = index + 1 === stage
        const past = index + 1 < stage
        return (
          <li
            key={seconds}
            aria-current={current ? 'step' : undefined}
            className={cn(
              'flex flex-col items-center border-[0.15em] px-[0.3em] py-[0.15em] text-center leading-tight',
              current
                ? 'border-gold bg-gold text-ink'
                : past
                  ? 'border-muted-foreground/40 text-muted-foreground/60'
                  : 'border-foreground/40 text-foreground',
            )}
          >
            <span className="font-display">{seconds} s</span>
            <span className="text-[0.75em]">{STAGE_POINTS[index]} P</span>
          </li>
        )
      })}
    </ol>
  )
}
