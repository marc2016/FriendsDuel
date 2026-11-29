import { HowOftenItCounts } from '@/components/HowOftenItCounts'
import { Scoreboard } from '@/components/Scoreboard'
import { StageLights } from '@/components/StageLights'
import { Button } from '@/components/ui/button'
import type { RoomView } from '@/generated/messages'
import { viewerIn } from '@/lib/viewer'
import { nameOfRoundType, ROUND_TYPE_BLOCKS } from '@/rounds/roundTypes'

type RoundBreakPageProps = {
  room: RoomView
  onDeclareReady: () => void
  onStartNextRound: () => void
}

export function RoundBreakPage({ room, onDeclareReady, onStartNextRound }: RoundBreakPageProps) {
  const match = room.match!
  const upcoming = match.upcoming!
  const self = viewerIn(room)

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-4 px-4 py-4">
      <StageLights className="p-3">
        <Scoreboard scores={match.scores} />
      </StageLights>
      <section
        aria-label="Als Nächstes"
        className="flex flex-col gap-1 rounded-lg border bg-card p-4 text-card-foreground"
      >
        <h2 className="text-sm text-muted-foreground">
          Als Nächstes: Runde {upcoming.number} von {upcoming.count}
        </h2>
        <p className="font-display text-3xl tracking-wide text-gold uppercase">
          {nameOfRoundType(room.roundTypes, upcoming.roundType)}
        </p>
        <p className="text-sm text-muted-foreground">
          {ROUND_TYPE_BLOCKS[upcoming.roundType]?.summary(upcoming.settings)}
        </p>
        <HowOftenItCounts multiplier={upcoming.multiplier} />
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
