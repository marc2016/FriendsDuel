import { useLook } from '@/looks/lookContext'
import { softPictureOf } from '@/looks/softPicture'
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
  const soft = useLook() === 'animated'
  const pixels = PICTURES[`./cards/${icon}.svg`]
  if (!pixels) return null
  const source = soft ? softPictureOf(pixels) : pixels
  return (
    <img
      src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`}
      alt=""
      aria-hidden="true"
      className={cn('shrink-0 pixel-picture', className)}
    />
  )
}
