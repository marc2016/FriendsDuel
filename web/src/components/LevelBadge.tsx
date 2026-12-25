import type { GameLevel } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { GAME_LEVELS, LEVEL_LABELS } from '@/rounds/gameFilter'

const COLOURS: Record<GameLevel, string> = {
  BEGINNER: 'text-level-beginner',
  INTERMEDIATE: 'text-level-intermediate',
  EXPERT: 'text-level-expert',
}

/** How hard a game is: one to three bars like a signal meter, and the word. */
export function LevelBadge({ level, className }: { level: GameLevel; className?: string }) {
  const bars = GAME_LEVELS.indexOf(level) + 1
  return (
    <span className={cn('flex items-center gap-2 text-sm', COLOURS[level], className)}>
      <svg
        aria-hidden="true"
        viewBox="0 0 8 6"
        shapeRendering="crispEdges"
        className="h-3 w-4 shrink-0 fill-current"
      >
        {GAME_LEVELS.map((of, index) => (
          <rect
            key={of}
            x={index * 3}
            y={4 - index * 2}
            width={2}
            height={2 + index * 2}
            opacity={index < bars ? 1 : 0.25}
          />
        ))}
      </svg>
      {LEVEL_LABELS[level]}
    </span>
  )
}
