import { RoundPhoneView } from '@/components/RoundPhoneView'
import { Scoreboard } from '@/components/Scoreboard'
import { Button } from '@/components/ui/button'
import type { RoomView } from '@/generated/messages'
import { viewerIn } from '@/lib/viewer'

type ResultPageProps = {
  room: RoomView
  onReturnToLobby: () => void
}

export function ResultPage({ room, onReturnToLobby }: ResultPageProps) {
  const match = room.match!
  const winner = match.scores.find((score) => score.team === match.winner)
  const viewerIsAdmin = viewerIn(room).admin

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-4 px-4 py-6">
      <h1 className="text-center text-4xl font-extrabold">
        {winner ? `${winner.name} gewinnt` : 'Unentschieden'}
      </h1>
      <Scoreboard scores={match.scores} />
      <section aria-label="Letzte Runde" className="rounded-lg border bg-card p-4">
        <RoundPhoneView round={match.round} />
      </section>
      {viewerIsAdmin && (
        <Button className="mt-auto" onClick={onReturnToLobby}>
          Zurück in die Lobby
        </Button>
      )}
    </main>
  )
}
