import { BuzzShockwave } from '@/components/BuzzShockwave'
import { Confetti } from '@/components/Confetti'
import { Problem } from '@/components/Problem'
import { RoundPhoneView } from '@/components/RoundPhoneView'
import { RoundSkippedNotice } from '@/components/RoundSkippedNotice'
import { Scoreboard } from '@/components/Scoreboard'
import { Stage } from '@/components/Stage'
import { StageLights } from '@/components/StageLights'
import { Button } from '@/components/ui/button'
import type { RoomView } from '@/generated/messages'
import { viewerIn } from '@/lib/viewer'

type ResultPageProps = {
  room: RoomView
  onReturnToLobby: () => void
  problem?: string
}

export function ResultPage({ room, onReturnToLobby, problem }: ResultPageProps) {
  const match = room.match!
  const winner = match.scores.find((score) => score.team === match.winner)
  const viewerIsAdmin = viewerIn(room).admin

  return (
    <Stage>
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-4 px-4 py-6">
        <StageLights className="flex flex-col gap-4 p-4">
          <h1 className="text-center font-display text-5xl tracking-wide text-gold uppercase">
            {winner ? `${winner.name} gewinnt` : 'Unentschieden'}
          </h1>
          <Scoreboard scores={match.scores} winner={match.winner} />
        </StageLights>
        <section aria-label="Letzte Runde" className="rounded-lg border bg-card p-4">
          {match.roundSkipped ? <RoundSkippedNotice /> : <RoundPhoneView round={match.round} />}
        </section>
        {problem && <Problem>{problem}</Problem>}
        {viewerIsAdmin && (
          <Button className="mt-auto" onClick={onReturnToLobby}>
            Zurück in die Lobby
          </Button>
        )}
      </main>
      <BuzzShockwave teams={room.teams} />
      <Confetti />
    </Stage>
  )
}
