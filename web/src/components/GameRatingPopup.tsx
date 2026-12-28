import { useId, useState } from 'react'
import { RemainingTime } from '@/components/RemainingTime'
import { Button } from '@/components/ui/button'
import type { GameRatingView, RoomView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { PixelSign } from '@/looks/PixelSign'
import { STAR } from '@/looks/star'
import { nameOfRoundType } from '@/rounds/roundTypes'

const STARS = [1, 2, 3, 4, 5]

type GameRatingPopupProps = {
  room: RoomView
  serverClockOffset: number
  /** Without stars the player does not want to rate the game. */
  onRate: (stars: number | null) => void
}

/**
 * Asks the player for a few seconds how the last game was. It lies above the page without blocking
 * it, and is gone once the server has the answer or the time is up.
 */
export function GameRatingPopup({ room, serverClockOffset, onRate }: GameRatingPopupProps) {
  if (!room.rating) return null
  return (
    <OpenRating
      key={room.rating.startedAt}
      rating={room.rating}
      game={nameOfRoundType(room.roundTypes, room.rating.roundType)}
      serverClockOffset={serverClockOffset}
      onRate={onRate}
    />
  )
}

type OpenRatingProps = Pick<GameRatingPopupProps, 'serverClockOffset' | 'onRate'> & {
  rating: GameRatingView
  game: string
}

function OpenRating({ rating, game, serverClockOffset, onRate }: OpenRatingProps) {
  const titleId = useId()
  const [pointedAt, setPointedAt] = useState(0)
  return (
    <section
      role="dialog"
      aria-labelledby={titleId}
      className="panel fixed inset-x-4 bottom-[calc(var(--footer-height,0px)+1rem)] z-30 mx-auto flex max-w-md flex-col gap-3 bg-card p-4 text-center text-card-foreground shadow-2xl"
    >
      <h2 id={titleId} className="font-display text-2xl tracking-wide">
        Wie war „{game}“?
      </h2>
      <div className="flex justify-center gap-1" onPointerLeave={() => setPointedAt(0)}>
        {STARS.map((stars) => (
          <button
            key={stars}
            type="button"
            aria-label={stars === 1 ? '1 Stern' : `${stars} Sterne`}
            className={cn(
              'flex size-13 items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-ring active:translate-y-0.5',
              stars <= pointedAt ? 'text-gold' : 'text-muted-foreground',
            )}
            onPointerEnter={() => setPointedAt(stars)}
            onFocus={() => setPointedAt(stars)}
            onBlur={() => setPointedAt(0)}
            onClick={() => onRate(stars)}
          >
            <PixelSign rows={STAR} className="size-10" />
          </button>
        ))}
      </div>
      <RemainingTime
        timeLimitStart={rating.startedAt}
        deadline={rating.endsAt}
        serverClockOffset={serverClockOffset}
      />
      <Button variant="secondary" onClick={() => onRate(null)}>
        Nicht bewerten
      </Button>
    </section>
  )
}
