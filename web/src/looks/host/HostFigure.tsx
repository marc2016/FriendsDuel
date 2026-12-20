import { GRID_HEIGHT, GRID_WIDTH } from '@/avatar/pixel/grid'
import { hostFigure } from './hostFigure'

export function HostFigure() {
  return (
    <svg
      role="img"
      aria-label="Moderator"
      className="pixel-figure"
      viewBox={`0 0 ${GRID_WIDTH} ${GRID_HEIGHT}`}
      preserveAspectRatio="xMidYMax meet"
      shapeRendering="crispEdges"
      style={{ filter: 'var(--figure-light)' }}
    >
      {hostFigure().map(({ testId, runs }) => (
        <g key={testId} data-testid={testId}>
          {runs.map(({ x, y, width, height, fill }) => (
            <rect key={`${x},${y}`} x={x} y={y} width={width} height={height} fill={fill} />
          ))}
        </g>
      ))}
    </svg>
  )
}
