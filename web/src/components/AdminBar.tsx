import type { ReactNode } from 'react'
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
  /** Further controls of the room admin, such as the settings menu, at the end of the bar. */
  children?: ReactNode
}

export function AdminBar({ room, controls, problem, children }: AdminBarProps) {
  const match = room.match!

  return (
    <section
      aria-label="Bedienleiste Raum-Admin"
      className="flex flex-wrap items-center gap-2 md:gap-3"
    >
      <h2 className="sr-only">Raum-Admin</h2>
      {/* After a question, "Weiter" stands next to the result instead. */}
      {match.pause?.standings ? null : match.pause ? (
        // Once pressed, everyone is on the way back and the game goes on by itself.
        <Button onClick={controls.onResume} disabled={match.pause.endsAt !== null}>
          Fortsetzen
        </Button>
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
      {children}
      {problem && <Problem>{problem}</Problem>}
    </section>
  )
}
