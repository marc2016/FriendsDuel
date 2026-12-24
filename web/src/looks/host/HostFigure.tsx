import { useId } from 'react'
import { GRID_HEIGHT, GRID_WIDTH } from '@/avatar/pixel/grid'
import { SoftFigureFilters, SoftLayers } from '@/avatar/SoftFigure'
import { useLook } from '@/looks/lookContext'
import { hostFigure } from './hostFigure'

export function HostFigure() {
  const soft = useLook() === 'animated'
  const id = useId().replaceAll(':', '')
  return (
    <svg
      role="img"
      aria-label="Moderator"
      className="pixel-figure"
      viewBox={`0 0 ${GRID_WIDTH} ${GRID_HEIGHT}`}
      preserveAspectRatio="xMidYMax meet"
      shapeRendering={soft ? 'geometricPrecision' : 'crispEdges'}
      style={{ filter: 'var(--figure-light)' }}
    >
      {soft ? (
        <>
          <SoftFigureFilters id={id} />
          <SoftLayers layers={hostFigure()} id={id} />
        </>
      ) : (
        hostFigure().map(({ testId, runs }) => (
          <g key={testId} data-testid={testId}>
            {runs.map(({ x, y, width, height, fill }) => (
              <rect key={`${x},${y}`} x={x} y={y} width={width} height={height} fill={fill} />
            ))}
          </g>
        ))
      )}
    </svg>
  )
}
