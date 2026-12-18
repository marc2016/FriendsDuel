import type { ReactNode } from 'react'
import { outcomeFor } from '@/avatar/moods'
import { HowOftenItCounts } from '@/components/HowOftenItCounts'
import { Logo } from '@/components/Logo'
import { TeamPodium } from '@/components/stage/TeamPodium'
import type { RoomView, RoundView, RoundTypeView, Team } from '@/generated/messages'
import { spotlitIn } from '@/lib/atTurn'
import { cn } from '@/lib/utils'
import { useLook } from '@/looks/lookContext'
import { showsABroadcast } from '@/looks/looks'
import { roundTypeOf } from '@/rounds/roundTypes'

const PLACES: Record<Team, string> = { RED: 'lg:col-start-1', BLUE: 'lg:col-start-3' }

export function SpectatorStage({ room, children }: { room: RoomView; children: ReactNode }) {
  const { match } = room
  const look = useLook()
  const spotlit = match ? spotlitIn(room) : []
  const podiums = room.teams.map((team) => (
    <div
      key={team.id}
      className={cn('flex min-w-0 flex-col justify-end lg:row-start-1 lg:min-h-0', PLACES[team.id])}
    >
      <TeamPodium
        team={team}
        size="tv"
        score={match?.scores.find((score) => score.team === team.id)}
        winner={match?.winner === team.id}
        spotlit={spotlit}
        outcome={room.phase === 'RESULT' ? outcomeFor(match!.winner, team.id) : undefined}
      />
    </div>
  ))
  const podiumRow = 'grid grid-cols-2 gap-4 lg:col-span-full lg:row-start-1 lg:grid-cols-subgrid'
  return (
    <>
      {match &&
        (showsABroadcast(look) ? (
          <BroadcastBar room={room} round={match.round} />
        ) : (
          <LogoAndCode room={room} />
        ))}
      {/* The podiums share the columns of the frame, so the middle lies between them without
          lying inside the score. */}
      <div className="grid flex-1 gap-4 lg:min-h-0 lg:grid-cols-[minmax(0,22%)_minmax(0,1fr)_minmax(0,22%)] lg:gap-8">
        {match ? (
          <section aria-label="Punktestand" className={podiumRow}>
            {podiums}
          </section>
        ) : (
          <div className={podiumRow}>{podiums}</div>
        )}
        <div className="relative flex min-w-0 flex-col gap-4 lg:col-start-2 lg:row-start-1 lg:min-h-0 lg:gap-4">
          {children}
        </div>
      </div>
    </>
  )
}

function BroadcastBar({ room, round }: { room: RoomView; round: RoundView }) {
  return (
    <header
      data-testid="broadcast-bar"
      className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 lg:grid lg:grid-cols-[1fr_auto_1fr]"
    >
      <Logo className="text-xl lg:text-2xl" />
      {room.phase === 'ROUND' && <BroadcastRound round={round} roundTypes={room.roundTypes} />}
      <section aria-label="Raum-Code" className="broadcast-code lg:col-start-3 lg:justify-self-end">
        <p className="broadcast-code-label text-xs lg:text-lg">Raum</p>
        <p className="broadcast-code-value text-2xl leading-none lg:text-4xl">{room.code}</p>
      </section>
    </header>
  )
}

function BroadcastRound({ round, roundTypes }: { round: RoundView; roundTypes: RoundTypeView[] }) {
  const roundType = roundTypeOf(roundTypes, round.roundType)
  return (
    <div className="order-last flex basis-full flex-wrap items-baseline justify-center gap-x-4 text-center lg:order-none lg:col-start-2 lg:flex-col lg:items-center lg:gap-1">
      <p className="flex flex-wrap items-baseline justify-center gap-x-6 lg:text-2xl">
        <span className="broadcast-kicker text-sm leading-none lg:text-xl">
          Runde {round.number} von {round.count}
        </span>
        <HowOftenItCounts multiplier={round.multiplier} />
      </p>
      {roundType && (
        <p className="broadcast-title text-lg leading-none wrap-anywhere lg:text-4xl">
          {roundType.name}
        </p>
      )}
    </div>
  )
}

function LogoAndCode({ room }: { room: RoomView }) {
  return (
    <header className="flex items-center justify-between gap-4">
      <Logo className="text-2xl" />
      <section aria-label="Raum-Code" className="flex items-baseline gap-3">
        <p className="text-sm text-muted-foreground lg:text-2xl">Raum-Code</p>
        <p className="font-display text-3xl leading-none tracking-widest text-gold lg:text-5xl">
          {room.code}
        </p>
      </section>
    </header>
  )
}
