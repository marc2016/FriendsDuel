import { cn } from '@/lib/utils'

const ICONS = import.meta.glob<string>('../rounds/*/icon.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
})

/** The 16 × 16 pixel icon of a round type as a data address, or undefined if it has none. */
export function iconOf(roundType: string): string | undefined {
  const source = ICONS[`../rounds/${roundType}/icon.svg`]
  return source === undefined
    ? undefined
    : `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`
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
  const source = iconOf(roundType)
  if (!source) return null
  return (
    <img
      src={source}
      alt=""
      aria-hidden="true"
      data-testid="game-icon"
      data-round-type={roundType}
      className={cn('inline-block shrink-0 [image-rendering:pixelated]', SIZES[size], className)}
    />
  )
}
