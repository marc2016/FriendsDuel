import type { ReactNode } from 'react'
import { useLook } from '@/looks/lookContext'
import { MAP_PIN_PALETTE as COLOURS } from '@/looks/mapPinPalette'
import { cn } from '@/lib/utils'
import {
  COLUMNS,
  MAP_RATIO,
  mapPaths,
  ROWS,
  softMapPaths,
  type MapLayer,
} from '@/rounds/mapPin/germanyMap'

const PATHS = [...mapPaths()]
let softPaths: typeof PATHS | undefined
const softPathsOnce = () => (softPaths ??= [...softMapPaths()])

/** Joins the cells of a line that touch only at a corner, and closes the seams between patches. */
const softEdge = (layer: MapLayer) => (/^(state-|abroad)/.test(layer) ? 0.4 : 0.9)

function fillOf(layer: MapLayer, showStates: boolean) {
  if (layer === 'border') return showStates ? COLOURS.border : COLOURS.land
  if (layer.startsWith('state-')) {
    return showStates ? COLOURS.states[Number(layer.slice('state-'.length))] : COLOURS.land
  }
  return COLOURS[layer as 'shore' | 'abroad' | 'frontier' | 'water']
}

/**
 * The pixel map without any names. What lies on it is placed by shares of its size and may stand
 * out above it, such as a pin on Sylt.
 */
export function GermanyMap({
  showStates,
  className,
  children,
}: {
  showStates: boolean
  className?: string
  children?: ReactNode
}) {
  const soft = useLook() === 'animated'
  return (
    <div
      className={cn(
        '@container relative w-full border-3 border-(--ink) in-data-[look=animated]:rounded-2xl',
        className,
      )}
      style={{ aspectRatio: MAP_RATIO, background: COLOURS.sea }}
    >
      <svg
        viewBox={`0 0 ${COLUMNS} ${ROWS}`}
        shapeRendering={soft ? undefined : 'crispEdges'}
        aria-hidden="true"
        className="block h-full w-full in-data-[look=animated]:rounded-[0.8rem]"
      >
        {(soft ? softPathsOnce() : PATHS).map(([layer, path]) => {
          const colour = fillOf(layer, showStates)
          return (
            <path
              key={layer}
              d={path}
              fill={colour}
              {...(soft && {
                stroke: colour,
                strokeWidth: softEdge(layer),
                strokeLinejoin: 'round',
              })}
            />
          )
        })}
      </svg>
      {children}
    </div>
  )
}
