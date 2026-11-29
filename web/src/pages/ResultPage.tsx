import { RoundPhoneView } from '@/components/RoundPhoneView'
import { Scoreboard } from '@/components/Scoreboard'
import type { RoomView } from '@/generated/messages'

export function ResultPage({ room }: { room: RoomView }) {
  const match = room.match!
  const winner = match.scores.find((score) => score.team === match.winner)

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-4 px-4 py-6">
      <h1 className="text-center text-4xl font-extrabold">
        {winner ? `${winner.name} gewinnt` : 'Unentschieden'}
      </h1>
      <Scoreboard scores={match.scores} />
      <section aria-label="Letzte Runde" className="rounded-lg border bg-card p-4">
        <RoundPhoneView round={match.round} />
      </section>
    </main>
  )
}
