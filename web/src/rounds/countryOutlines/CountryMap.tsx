import { useEffect, useRef } from 'react'
import type { CountryOutlinesView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { drawMap, MAP_COLUMNS, MAP_ROWS } from '@/rounds/countryOutlines/mapArt'

type CountryMapProps = {
  view: CountryOutlinesView
  /** The room the map may fill. */
  className?: string
  /** The size of the words on the map. */
  labelClassName?: string
}

/** The shape to guess, with everything the hints have added so far. */
export function CountryMap({ view, className, labelClassName }: CountryMapProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const { outline, land, borders, place, firstLetter, solution } = view
  const solved = solution !== null
  const { x, y } = place ?? { x: null, y: null }

  useEffect(() => {
    const context = canvas.current?.getContext('2d')
    if (context) {
      const spot = x === null || y === null ? null : { x, y }
      drawMap(context, { outline, land, borders, place: spot, solved })
    }
  }, [outline, land, borders, x, y, solved])

  return (
    <div
      className={cn('grid min-h-0 w-full place-items-center [container-type:size]', className)}
      data-testid="country-map-room"
    >
      <div
        className="panel relative overflow-hidden"
        style={{
          width: `min(100cqw, calc(100cqh * ${MAP_COLUMNS / MAP_ROWS}))`,
          aspectRatio: MAP_COLUMNS / MAP_ROWS,
        }}
      >
        <canvas
          ref={canvas}
          width={MAP_COLUMNS}
          height={MAP_ROWS}
          role="img"
          aria-label={describe(view)}
          data-testid="country-map"
          className="block h-full w-full [image-rendering:pixelated]"
        />
        {place?.name && (
          <span
            className={cn(
              'pointer-events-none absolute max-w-1/2 bg-(--ink) px-[0.4em] font-display leading-tight',
              place.x > MAP_COLUMNS / 2 && '-translate-x-full',
              labelClassName,
            )}
            style={{
              left: `${((place.x + (place.x > MAP_COLUMNS / 2 ? -5 : 6)) / MAP_COLUMNS) * 100}%`,
              top: `${Math.min(88, Math.max(1, (place.y / MAP_ROWS) * 100 - 4))}%`,
            }}
          >
            {place.name}
          </span>
        )}
        {firstLetter && !solved && (
          <span
            className={cn(
              'pointer-events-none absolute top-[3%] left-[2%] bg-(--ink) px-[0.4em] font-display leading-tight text-gold',
              labelClassName,
            )}
          >
            Beginnt mit {firstLetter}
          </span>
        )}
      </div>
    </div>
  )
}

function describe({ land, place, firstLetter, solution }: CountryOutlinesView) {
  if (solution) return `Umriss von ${solution.name}`
  return [
    'Gesuchter Umriss',
    land && 'mit Nachbarn und Meer',
    place && (place.name ? `mit dem Ort ${place.name}` : 'mit einem Punkt für den Ort'),
    firstLetter && `Anfangsbuchstabe ${firstLetter}`,
  ]
    .filter(Boolean)
    .join(', ')
}
