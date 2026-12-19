import { GameCover } from '@/components/GameCover'
import { GameIcon } from '@/components/GameIcon'
import { HowOftenItCounts } from '@/components/HowOftenItCounts'
import { FaceDownCard } from '@/components/Playlist'
import { Wheel } from '@/components/wheel/Wheel'
import type { RoomView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { nameOfRoundType, ROUND_TYPE_BLOCKS } from '@/rounds/roundTypes'

/**
 * What comes after the round break: the next game, a face-down card when it is a surprise, or the
 * wheel with every game not played yet when the wheel picks it.
 */
export function NextUp({ room, large }: { room: RoomView; large?: boolean }) {
  const match = room.match!
  const upcoming = match.upcoming
  const played = match.round.number
  const count = match.round.count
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
  if (upcoming.hidden || upcoming.roundType === null) {
    return (
      <>
        <h2 className={heading}>
          Als Nächstes: Runde {upcoming.number} von {upcoming.count}
        </h2>
        <div className="flex items-center gap-4">
          <FaceDownCard className={large ? 'w-40' : 'w-16'} />
          <p className={title}>Überraschung</p>
        </div>
        <p className={large ? 'lg:text-4xl' : ''}>
          <HowOftenItCounts multiplier={upcoming.multiplier} />
        </p>
      </>
    )
  }
  const name = nameOfRoundType(room.roundTypes, upcoming.roundType)
  return (
    <>
      <h2 className={heading}>
        Als Nächstes: Runde {upcoming.number} von {upcoming.count}
      </h2>
      <div className={cn('flex items-center gap-4', large && 'justify-center')}>
        <GameCover
          roundType={upcoming.roundType}
          name={name}
          form="card"
          decorative
          className={large ? 'w-32 shrink-0' : 'w-16 shrink-0'}
        />
        <p className={cn(title, 'flex items-center gap-3')}>
          <GameIcon roundType={upcoming.roundType} size={large ? 64 : 32} />
          <span>{name}</span>
        </p>
      </div>
      <p className={large ? 'text-muted-foreground lg:text-4xl' : 'text-sm text-muted-foreground'}>
        {upcoming.settings && ROUND_TYPE_BLOCKS[upcoming.roundType]?.summary(upcoming.settings)}
      </p>
      <p className={large ? 'lg:text-4xl' : ''}>
        <HowOftenItCounts multiplier={upcoming.multiplier} />
      </p>
    </>
  )
}
