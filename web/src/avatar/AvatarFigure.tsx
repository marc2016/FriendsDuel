import type { Avatar, Team } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { GRID_HEIGHT, GRID_WIDTH } from './pixel/grid'
import { pixelFigure } from './pixel/pixelFigure'

export type AvatarMood = 'idle' | 'happy' | 'shocked' | 'sad'
export type AvatarMotion = 'idle' | 'jump' | 'cheer' | 'none'

const MOTIONS: Record<AvatarMotion, string> = {
  idle: 'motion-safe:animate-avatar-bob',
  jump: 'motion-safe:animate-avatar-jump',
  cheer: 'motion-safe:animate-avatar-cheer',
  none: '',
}

type AvatarFigureProps = {
  avatar: Avatar
  team?: Team
  mood?: AvatarMood
  name: string
  motion?: AvatarMotion
}

// A figure is drawn from square pixels only: every part is a set of rectangles on whole units of
// the grid, and the look decides the outline colour, light and floor shadow.
export function AvatarFigure({
  avatar,
  team,
  mood = 'idle',
  name,
  motion = 'none',
}: AvatarFigureProps) {
  return (
    <svg
      role="img"
      aria-label={name}
      data-mood={mood}
      className="pixel-figure"
      viewBox={`0 0 ${GRID_WIDTH} ${GRID_HEIGHT}`}
      preserveAspectRatio="xMidYMax meet"
      shapeRendering="crispEdges"
      style={{ filter: 'var(--figure-light)' }}
    >
      <g data-testid="avatar-motion" className={cn('avatar-motion', MOTIONS[motion])}>
        {pixelFigure(avatar, mood, team).map(({ testId, runs }, place) => (
          <g key={`${testId}-${place}`} data-testid={testId}>
            {runs.map(({ x, y, width, height, fill }) => (
              <rect key={`${x},${y}`} x={x} y={y} width={width} height={height} fill={fill} />
            ))}
          </g>
        ))}
      </g>
    </svg>
  )
}
