import { useId } from 'react'
import type { Avatar, Team } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { useLook } from '@/looks/lookContext'
import { TrophyInHands } from '@/looks/trophy/Trophy'
import { SoftFigureFilters, SoftLayers } from './SoftFigure'
import { GRID_HEIGHT, GRID_WIDTH } from './pixel/grid'
import { pixelFigure, type DrawnLayer } from './pixel/pixelFigure'
import { LIFTING_ARM } from './pixel/robot'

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
  /** The figure lifts the trophy of its team above its head. */
  trophy?: boolean
}

const MIDDLE = GRID_WIDTH / 2
// The base of the lifted trophy stands between the hands, just above the head.
const LIFTED_TROPHY_RIM = -15

// In Pixel a figure is drawn from square pixels only: every part is a set of rectangles on whole
// units of the grid, and the look decides the outline colour, light and floor shadow. Trickfilm
// draws the same parts as soft, round, lit bodies.
export function AvatarFigure({
  avatar,
  team,
  mood = 'idle',
  name,
  motion = 'none',
  trophy = false,
}: AvatarFigureProps) {
  const soft = useLook() === 'animated'
  const id = useId().replaceAll(':', '')
  const layers = pixelFigure(avatar, mood, team, trophy)
  const lifting = layers.filter(({ testId }) => testId === LIFTING_ARM)
  const figure = layers.filter(({ testId }) => testId !== LIFTING_ARM)
  return (
    <svg
      role="img"
      aria-label={name}
      data-mood={mood}
      className={cn('pixel-figure', trophy && 'overflow-visible')}
      viewBox={`0 0 ${GRID_WIDTH} ${GRID_HEIGHT}`}
      preserveAspectRatio="xMidYMax meet"
      shapeRendering={soft ? 'geometricPrecision' : 'crispEdges'}
      style={{ filter: 'var(--figure-light)' }}
    >
      {soft && <SoftFigureFilters id={id} />}
      <g data-testid="avatar-motion" className={cn('avatar-motion', MOTIONS[motion])}>
        <Layers layers={figure} soft={soft} id={id} />
        {trophy && team && (
          <>
            <TrophyInHands of={team} x={MIDDLE} y={LIFTED_TROPHY_RIM} />
            <Layers layers={lifting} soft={soft} id={id} />
          </>
        )}
      </g>
    </svg>
  )
}

function Layers({ layers, soft, id }: { layers: DrawnLayer[]; soft: boolean; id: string }) {
  if (soft) return <SoftLayers layers={layers} id={id} />
  return layers.map(({ testId, runs }, place) => (
    <g key={`${testId}-${place}`} data-testid={testId}>
      {runs.map(({ x, y, width, height, fill }) => (
        <rect key={`${x},${y}`} x={x} y={y} width={width} height={height} fill={fill} />
      ))}
    </g>
  ))
}
