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
      className="flex flex-col gap-3 rounded-lg border bg-card p-4 text-card-foreground lg:flex-1 lg:flex-row lg:flex-wrap lg:items-center lg:py-3"
    >
      <h2 className="font-display text-xl tracking-wide uppercase lg:mr-auto">Raum-Admin</h2>
      {match.pause ? (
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
