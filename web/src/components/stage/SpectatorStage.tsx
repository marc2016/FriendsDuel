import type { ReactNode } from 'react'
import { outcomeFor, useAvatarMood } from '@/avatar/moods'
import { HowOftenItCounts } from '@/components/HowOftenItCounts'
import { Logo } from '@/components/Logo'
import { TeamPodium } from '@/components/stage/TeamPodium'
import type { RoomView, RoundView, RoundTypeView, Team, TeamView } from '@/generated/messages'
import { spotlitIn } from '@/lib/atTurn'
import { cn } from '@/lib/utils'
import { roundTypeOf } from '@/rounds/roundTypes'

const PLACES: Record<Team, string> = { RED: 'lg:col-start-1', BLUE: 'lg:col-start-3' }

export function SpectatorStage({ room, children }: { room: RoomView; children: ReactNode }) {
  const { match } = room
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
  // Between two rounds the guests sit in the talk show corner of the studio behind, so only their
  // scores stand in front, on plates at the top, and the card and the host have the bottom.
  if (match && room.phase === 'ROUND_BREAK') {
    return (
      <>
        <BroadcastBar room={room} round={match.round} />
        <section
          aria-label="Punktestand"
          data-testid="score-plates"
          className="grid grid-cols-2 gap-4 lg:gap-[40%]"
        >
          {room.teams.map((team) => (
            <ScorePlate
              key={team.id}
              team={team}
              points={match.scores.find((score) => score.team === team.id)?.points ?? 0}
            />
          ))}
        </section>
        <div className="relative flex min-h-0 flex-1 flex-col justify-end gap-4">{children}</div>
      </>
    )
  }
  return (
    <>
      {match && <BroadcastBar room={room} round={match.round} />}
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

function BroadcastBar({ room, round }: { room: RoomView; round: RoundView | null }) {
  return (
    <header
      data-testid="broadcast-bar"
      className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 lg:grid lg:grid-cols-[1fr_auto_1fr]"
    >
      <Logo className="text-xl lg:text-2xl" />
      {room.phase === 'ROUND' && round && (
        <BroadcastRound round={round} roundTypes={room.roundTypes} />
      )}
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

function ScorePlate({ team, points }: { team: TeamView; points: number }) {
  return (
    <section
      aria-label={`Team ${team.name}`}
      data-testid="score-plate"
      data-team={team.id}
      className="pixel-score-plate flex items-center justify-between gap-4 rounded-2xl px-5 py-2 lg:px-8 lg:py-3"
    >
      <p className="min-w-0 truncate text-xl font-semibold lg:text-4xl">{team.name}</p>
      <p
        data-testid="team-points"
        className="font-display text-3xl leading-none tabular-nums lg:text-6xl"
      >
        {points}
      </p>
      {/* The figures sit on the sofa of the studio behind; screen readers hear who sits there. */}
      <ul className="sr-only">
        {team.players.map((player) => (
          <SeatedGuest key={player.nickname} nickname={player.nickname} team={team.id} />
        ))}
      </ul>
    </section>
  )
}

function SeatedGuest({ nickname, team }: { nickname: string; team: Team }) {
  const mood = useAvatarMood(nickname, team)
  return (
    <li role="img" aria-label={nickname} data-mood={mood}>
      {nickname}
    </li>
  )
}
