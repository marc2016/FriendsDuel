import { useId } from 'react'
import type { Avatar, Team } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { useLook } from '@/looks/lookContext'
import { SoftFigureFilters, SoftLayers } from './SoftFigure'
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

// In Pixel a figure is drawn from square pixels only: every part is a set of rectangles on whole
// units of the grid, and the look decides the outline colour, light and floor shadow. Trickfilm
// draws the same parts as soft, round, lit bodies.
export function AvatarFigure({
  avatar,
  team,
  mood = 'idle',
  name,
  motion = 'none',
}: AvatarFigureProps) {
  const soft = useLook() === 'animated'
  const id = useId().replaceAll(':', '')
  const layers = pixelFigure(avatar, mood, team)
  return (
    <svg
      role="img"
      aria-label={name}
      data-mood={mood}
      className="pixel-figure"
      viewBox={`0 0 ${GRID_WIDTH} ${GRID_HEIGHT}`}
      preserveAspectRatio="xMidYMax meet"
      shapeRendering={soft ? 'geometricPrecision' : 'crispEdges'}
      style={{ filter: 'var(--figure-light)' }}
    >
      {soft && <SoftFigureFilters id={id} />}
      <g data-testid="avatar-motion" className={cn('avatar-motion', MOTIONS[motion])}>
        {soft ? (
          <SoftLayers layers={layers} id={id} />
        ) : (
          layers.map(({ testId, runs }, place) => (
            <g key={`${testId}-${place}`} data-testid={testId}>
              {runs.map(({ x, y, width, height, fill }) => (
                <rect key={`${x},${y}`} x={x} y={y} width={width} height={height} fill={fill} />
              ))}
            </g>
          ))
        )}
      </g>
    </svg>
  )
}
