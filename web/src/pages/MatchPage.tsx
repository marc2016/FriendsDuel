import { AdminBar, type InterventionControls } from '@/components/AdminBar'
import { Buzzer } from '@/components/Buzzer'
import { HowOftenItCounts } from '@/components/HowOftenItCounts'
import { PauseNotice } from '@/components/PauseNotice'
import { RemainingTime } from '@/components/RemainingTime'
import { RoundPhoneView } from '@/components/RoundPhoneView'
import { Scoreboard } from '@/components/Scoreboard'
import { StageLights } from '@/components/StageLights'
import { useRoundStarted } from '@/connection/entrances'
import type { RoomView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { viewerIn } from '@/lib/viewer'

type MatchPageProps = {
  room: RoomView
  serverClockOffset: number
  onBuzz: () => void
  interventions: InterventionControls
  problem?: string
}

export function MatchPage({
  room,
  serverClockOffset,
  onBuzz,
  interventions,
  problem,
}: MatchPageProps) {
  const match = room.match!
  const { round } = match
  const playerCount = room.teams.flatMap((team) => team.players).length
  const roundStarted = useRoundStarted()
  const ownTeam = room.teams.find((team) => team.players.some((player) => player.self))!.id

  return (
    <>
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-4 px-4 py-4">
        <StageLights className="p-3">
          <Scoreboard scores={match.scores} />
        </StageLights>
        <p className="flex items-center justify-between text-sm text-muted-foreground">
          <span
            className={cn(
              'font-display text-xl tracking-wide text-gold uppercase',
              roundStarted && 'motion-safe:animate-pop',
            )}
          >
            Runde {round.number} von {round.count}
          </span>
          <HowOftenItCounts multiplier={round.multiplier} />
        </p>
        {match.pause && <PauseNotice pause={match.pause} teams={room.teams} />}
        <section aria-label="Runde" className="flex flex-1 flex-col justify-center">
          <RoundPhoneView round={round} />
        </section>
        <div className="flex flex-col gap-2 rounded-lg border bg-card px-4 py-2">
          <p className="wrap-anywhere">
            Am Zug: {round.atTurn.length === playerCount ? 'alle' : round.atTurn.join(', ')}
          </p>
          {round.timeLimitStart !== null && round.deadline !== null && (
            <RemainingTime
              timeLimitStart={round.timeLimitStart}
              deadline={round.deadline}
              serverClockOffset={serverClockOffset}
              pausedAt={match.pause?.since}
            />
          )}
        </div>
        <section aria-label="Eingabe" className="mt-auto flex justify-center pb-2">
          {round.allowedActions.includes('BUZZ') && <Buzzer team={ownTeam} onBuzz={onBuzz} />}
        </section>
      </main>
      {viewerIn(room).admin && (
        <div className="mx-auto w-full max-w-md px-4 pb-6">
          <AdminBar room={room} controls={interventions} problem={problem} />
        </div>
      )}
    </>
  )
}
