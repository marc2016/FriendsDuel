import { cn } from '@/lib/utils'

const PICTURES = import.meta.glob<string>('./cards/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
})

/** The names of all pictures; a card names one of them as its icon. */
export const PICTURE_NAMES = Object.keys(PICTURES).map((file) =>
  file.slice('./cards/'.length, -'.svg'.length),
)

/** The 12 × 12 pixel picture on a card; decorative, since the title stands below it. */
export function CardPicture({ icon, className }: { icon: string; className: string }) {
  const source = PICTURES[`./cards/${icon}.svg`]
  if (!source) return null
  return (
    <img
      src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`}
      alt=""
      aria-hidden="true"
      className={cn('shrink-0 [image-rendering:pixelated]', className)}
    />
  )
}
