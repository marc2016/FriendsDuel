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
      className="flex flex-col gap-3 rounded-lg border bg-card p-4 text-card-foreground md:flex-1 md:flex-row md:flex-wrap md:items-center md:py-3"
    >
      <h2 className="font-display text-xl tracking-wide uppercase md:mr-auto">Raum-Admin</h2>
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
      {children}
      {problem && <Problem>{problem}</Problem>}
    </section>
  )
}

/**
 * Holds the bar of the room admin. On a phone it follows the page; from md on it stands across the
 * bottom edge of the window, so that it no longer floats in the middle of the stage (issue 202).
 * The spacer keeps the end of the page from hiding behind it.
 */
export function AdminDock({ children }: { children: ReactNode }) {
  return (
    <>
      <div aria-hidden="true" className="hidden h-20 md:block" />
      <div className="admin-dock mx-auto w-full max-w-md px-4 pb-6 md:fixed md:inset-x-0 md:bottom-0 md:z-30 md:max-w-none md:px-0 md:pb-0">
        <div className="md:mx-auto md:max-w-7xl md:px-8 md:pb-3">{children}</div>
      </div>
    </>
  )
}
