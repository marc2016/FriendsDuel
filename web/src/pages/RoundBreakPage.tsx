import { Scoreboard } from '@/components/Scoreboard'
import { Button } from '@/components/ui/button'
import type { RoomView } from '@/generated/messages'
import { nameOfRoundType, ROUND_TYPE_BLOCKS } from '@/rounds/roundTypes'
import { viewerIn } from '@/lib/viewer'

const HOW_OFTEN_IT_COUNTS: Partial<Record<number, string>> = {
  2: 'Zählt doppelt',
  3: 'Zählt dreifach',
  4: 'Zählt vierfach',
  5: 'Zählt fünffach',
}

type RoundBreakPageProps = {
  room: RoomView
  onDeclareReady: () => void
  onStartNextRound: () => void
}

export function RoundBreakPage({ room, onDeclareReady, onStartNextRound }: RoundBreakPageProps) {
  const match = room.match!
  const upcoming = match.upcoming!
  const howOftenItCounts = HOW_OFTEN_IT_COUNTS[upcoming.multiplier]
  const self = viewerIn(room)

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-4 px-4 py-4">
      <Scoreboard scores={match.scores} />
      <section
        aria-label="Als Nächstes"
        className="flex flex-col gap-1 rounded-lg border bg-card p-4 text-card-foreground"
      >
        <h2 className="text-sm text-muted-foreground">
          Als Nächstes: Runde {upcoming.number} von {upcoming.count}
        </h2>
        <p className="text-2xl font-extrabold">
          {nameOfRoundType(room.roundTypes, upcoming.roundType)}
        </p>
        <p className="text-sm text-muted-foreground">
          {ROUND_TYPE_BLOCKS[upcoming.roundType]?.summary(upcoming.settings)}
        </p>
        {howOftenItCounts && <p className="font-bold">{howOftenItCounts}</p>}
      </section>
      {match.ready.length > 0 && <p className="wrap-anywhere">Bereit: {match.ready.join(', ')}</p>}
      <section aria-label="Eingabe" className="mt-auto flex flex-col gap-2 pb-2">
        {!match.ready.includes(self.nickname) && <Button onClick={onDeclareReady}>Bereit</Button>}
        {self.admin && (
          <Button variant="secondary" onClick={onStartNextRound}>
            Nächste Runde starten
          </Button>
        )}
      </section>
    </main>
  )
}
