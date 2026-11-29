import { Buzzer } from '@/components/Buzzer'
import { RemainingTime } from '@/components/RemainingTime'
import { RoundPhoneView } from '@/components/RoundPhoneView'
import { Scoreboard } from '@/components/Scoreboard'
import type { RoomView } from '@/generated/messages'

type MatchPageProps = {
  room: RoomView
  serverClockOffset: number
  onBuzz: () => void
}

export function MatchPage({ room, serverClockOffset, onBuzz }: MatchPageProps) {
  const match = room.match!
  const { round } = match
  const playerCount = room.teams.flatMap((team) => team.players).length
  const ownTeam = room.teams.find((team) => team.players.some((player) => player.self))!.id

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-4 px-4 py-4">
      <Scoreboard scores={match.scores} />
      <p className="flex items-center justify-between text-sm text-muted-foreground">
        <span>
          Runde {round.number} von {round.count}
        </span>
        <span className="font-bold text-foreground">×{round.multiplier}</span>
      </p>
      <section aria-label="Runde" className="flex flex-1 flex-col justify-center">
        <RoundPhoneView round={round} />
      </section>
      <p className="flex items-center justify-between gap-3 rounded-lg border bg-card px-4 py-2">
        <span className="min-w-0 wrap-anywhere">
          Am Zug: {round.atTurn.length === playerCount ? 'alle' : round.atTurn.join(', ')}
        </span>
        {round.deadline !== null && (
          <RemainingTime deadline={round.deadline} serverClockOffset={serverClockOffset} />
        )}
      </p>
      <section aria-label="Eingabe" className="mt-auto flex justify-center pb-2">
        {round.allowedActions.includes('BUZZ') && <Buzzer team={ownTeam} onBuzz={onBuzz} />}
      </section>
    </main>
  )
}
