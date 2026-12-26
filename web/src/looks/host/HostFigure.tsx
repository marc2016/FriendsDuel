import { useId } from 'react'
import { GRID_HEIGHT, GRID_WIDTH } from '@/avatar/pixel/grid'
import type { DrawnLayer } from '@/avatar/pixel/pixelFigure'
import { SoftFigureFilters, SoftLayers } from '@/avatar/SoftFigure'
import { cn } from '@/lib/utils'
import { useLook } from '@/looks/lookContext'
import { TrophyInHands } from '@/looks/trophy/Trophy'
import type { TrophyFor } from '@/looks/trophy/trophy'
import { HANDS_AT_THE_TROPHY, HELD_TROPHY, hostFigure } from './hostFigure'

/** The host; `trophy` puts the trophy for that team into his hands. */
export function HostFigure({ trophy }: { trophy?: TrophyFor }) {
  const soft = useLook() === 'animated'
  const id = useId().replaceAll(':', '')
  return (
    <svg
      role="img"
      aria-label="Moderator"
      className={cn('pixel-figure', trophy && 'overflow-visible')}
      viewBox={`0 0 ${GRID_WIDTH} ${GRID_HEIGHT}`}
      preserveAspectRatio="xMidYMax meet"
      shapeRendering={soft ? 'geometricPrecision' : 'crispEdges'}
      style={{ filter: 'var(--figure-light)' }}
    >
      {soft && <SoftFigureFilters id={id} />}
      <Layers layers={hostFigure(trophy !== undefined)} soft={soft} id={id} />
      {trophy && (
        <>
          <TrophyInHands of={trophy} {...HELD_TROPHY} />
          <Layers layers={[HANDS_AT_THE_TROPHY]} soft={soft} id={id} />
        </>
      )}
    </svg>
  )
}

function Layers({ layers, soft, id }: { layers: DrawnLayer[]; soft: boolean; id: string }) {
  if (soft) return <SoftLayers layers={layers} id={id} />
  return layers.map(({ testId, runs }) => (
    <g key={testId} data-testid={testId}>
      {runs.map(({ x, y, width, height, fill }) => (
        <rect key={`${x},${y}`} x={x} y={y} width={width} height={height} fill={fill} />
      ))}
    </g>
  ))
}
