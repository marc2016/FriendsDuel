import { HowOftenItCounts } from '@/components/HowOftenItCounts'
import { FaceDownCard } from '@/components/Playlist'
import { Wheel } from '@/components/wheel/Wheel'
import type { RoomView } from '@/generated/messages'
import { cn } from '@/lib/utils'

/**
 * What comes after the round break while its game is not known yet: a face-down card when it is a
 * surprise, or the wheel with every game not played yet when the wheel picks it. A known game is
 * announced on its card instead.
 */
export function NextUp({ room, large }: { room: RoomView; large?: boolean }) {
  const match = room.match!
  const upcoming = match.upcoming
  const played = match.round?.number ?? 0
  const count = room.playlist.length
  const heading = cn(large ? 'text-muted-foreground lg:text-4xl' : 'text-sm text-muted-foreground')
  const title = cn(
    'font-display tracking-wide wrap-anywhere text-gold uppercase',
    large ? 'text-4xl lg:text-8xl' : 'text-3xl',
  )

  if (!upcoming) {
    return (
      <>
        <h2 className={heading}>
          Als Nächstes: Runde {played + 1} von {count}
        </h2>
        <p className={title}>Das Glücksrad entscheidet</p>
        <Wheel
          fields={match.wheel}
          roundTypes={room.roundTypes}
          rotation={0}
          className={large ? 'max-h-[45vh] w-auto' : 'mx-auto max-w-56'}
        />
      </>
    )
  }
  return (
    <>
      <h2 className={heading}>
        Als Nächstes: Runde {upcoming.number} von {upcoming.count}
      </h2>
      <div className={cn('flex items-center gap-4', large && 'justify-center')}>
        <FaceDownCard className={large ? 'w-40' : 'w-16'} />
        <p className={title}>Überraschung</p>
      </div>
      <p className={large ? 'lg:text-4xl' : ''}>
        <HowOftenItCounts multiplier={upcoming.multiplier} />
      </p>
    </>
  )
}
