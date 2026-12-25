import type { MapPinShown } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import { rankOf } from '@/rounds/mapPin/texts'

/** Every pin with its rank and distance, closest first. */
export function RankedPins({
  pins,
  self,
  className,
}: {
  pins: MapPinShown[]
  self?: string
  className?: string
}) {
  return (
    <ol aria-label="Entfernungen" className={cn('flex w-full flex-col gap-1', className)}>
      {pins.map((pin) => (
        <li
          key={pin.nickname}
          data-team={pin.team}
          data-closest={pin.closest}
          className={cn(
            'flex min-w-0 items-baseline gap-x-[0.4em] border-l-6 in-data-[look=animated]:rounded-lg border-(--team) px-[0.4em] leading-snug',
            TEAM_COLOURS[pin.team].team,
            pin.nickname === self ? 'bg-secondary' : 'bg-muted',
            pin.closest && 'outline-3 -outline-offset-3 outline-gold',
          )}
        >
          <span className="shrink-0 text-muted-foreground">{rankOf(pin, pins)}.</span>
          <span className="min-w-0 flex-1 truncate text-left">{pin.nickname}</span>
          <strong className={cn('shrink-0', pin.bullseye && 'text-gold')}>
            {pin.bullseye && <span className="sr-only">Volltreffer, </span>}
            {pin.kilometres} km
          </strong>
        </li>
      ))}
    </ol>
  )
}
