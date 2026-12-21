import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import type { RoomView } from '@/generated/messages'

export type InterventionControls = {
  onPause: () => void
  onResume: () => void
  onSkipRound: () => void
}

type AdminBarProps = {
  room: RoomView
  controls: InterventionControls
  problem?: string
}

export function AdminBar({ room, controls, problem }: AdminBarProps) {
  const match = room.match!

  return (
    <section
      aria-label="Bedienleiste Raum-Admin"
      className="flex flex-col gap-3 rounded-lg border bg-card p-4 text-card-foreground md:flex-1 md:flex-row md:flex-wrap md:items-center md:py-3"
    >
      <h2 className="font-display text-xl tracking-wide uppercase md:mr-auto">Raum-Admin</h2>
      {/* After a question, "Weiter" stands next to the result instead. */}
      {match.pause?.standings ? null : match.pause ? (
        <Button onClick={controls.onResume}>Fortsetzen</Button>
      ) : (
        <Button variant="secondary" onClick={controls.onPause}>
          Anhalten
        </Button>
      )}
      {room.phase === 'ROUND' && (
        <Button variant="secondary" onClick={controls.onSkipRound}>
          Runde überspringen
        </Button>
      )}
      {problem && <Problem>{problem}</Problem>}
    </section>
  )
}
