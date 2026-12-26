import { PixelIcon } from '@/components/settings/PixelIcon'
import { useSpectators } from '@/connection/spectators'

/** Tells the players that someone is watching (issue 113), on a bar as an eye with the number. */
export function SpectatorCount({ inWords }: { inWords?: boolean }) {
  const devices = useSpectators()
  if (devices === 0) return null
  const words = devices === 1 ? '1 Gerät schaut zu' : `${devices} Geräte schauen zu`
  return (
    <p title={words} className="flex shrink-0 items-center gap-2 text-sm">
      <PixelIcon name="eye" className="size-5 text-gold" />
      <span className="sr-only">{words}</span>
      <span aria-hidden="true">{inWords ? words : devices}</span>
    </p>
  )
}
