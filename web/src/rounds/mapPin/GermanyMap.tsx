import type { ReactNode } from 'react'
import { MAP_PIN_PALETTE as COLOURS } from '@/looks/mapPinPalette'
import { cn } from '@/lib/utils'
import { COLUMNS, MAP_RATIO, mapPaths, ROWS, type MapLayer } from '@/rounds/mapPin/germanyMap'

const PATHS = [...mapPaths()]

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
  return (
    <div
      className={cn('@container relative w-full border-3 border-(--ink)', className)}
      style={{ aspectRatio: MAP_RATIO, background: COLOURS.sea }}
    >
      <svg
        viewBox={`0 0 ${COLUMNS} ${ROWS}`}
        shapeRendering="crispEdges"
        aria-hidden="true"
        className="block h-full w-full"
      >
        {PATHS.map(([layer, path]) => (
          <path key={layer} d={path} fill={fillOf(layer, showStates)} />
        ))}
      </svg>
      {children}
    </div>
  )
}
