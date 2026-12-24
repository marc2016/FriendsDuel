import { cn } from '@/lib/utils'
import { useLook } from '@/looks/lookContext'
import { softIconOf } from '@/looks/softIcon'

const ICONS = import.meta.glob<string>('../rounds/*/icon.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
})

const pixelsOf = (roundType: string) => ICONS[`../rounds/${roundType}/icon.svg`]

const addressOf = (source: string) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`

/** The 16 × 16 pixel icon of a round type as a data address, or undefined if it has none. */
export function iconOf(roundType: string): string | undefined {
  const pixels = pixelsOf(roundType)
  return pixels === undefined ? undefined : addressOf(pixels)
}

/** The soft icon of a round type for Trickfilm as a data address, or undefined if it has none. */
export function softIconSource(roundType: string): string | undefined {
  const pixels = pixelsOf(roundType)
  return pixels === undefined ? undefined : addressOf(softIconOf(roundType, pixels))
}

const SIZES = { 16: 'size-4', 32: 'size-8', 64: 'size-16', 128: 'size-32' } as const

type GameIconProps = {
  roundType: string
  /** Always a whole multiple of the 16 pixels of the icon, so that every pixel stays square. */
  size?: keyof typeof SIZES
  className?: string
}

/** The small sign of a game next to its name; decorative, since the name stands beside it. */
export function GameIcon({ roundType, size = 32, className }: GameIconProps) {
  const soft = useLook() === 'animated'
  const source = soft ? softIconSource(roundType) : iconOf(roundType)
  if (!source) return null
  return (
    <img
      src={source}
      alt=""
      aria-hidden="true"
      data-testid="game-icon"
      data-round-type={roundType}
      className={cn(
        'inline-block shrink-0',
        !soft && '[image-rendering:pixelated]',
        SIZES[size],
        className,
      )}
    />
  )
}
