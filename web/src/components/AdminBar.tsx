import type { ReactNode } from 'react'
import { ChangeGame } from '@/components/ChangeGame'
import { LeaveRoomButton } from '@/components/LeaveRoom'
import { MenuButton, PhoneMenu } from '@/components/PhoneMenu'
import { ReportMenuButton } from '@/components/ReportProblem'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import type { RoomView } from '@/generated/messages'
import { isPassingMoment } from '@/lib/showPace'
import { useWideScreen } from '@/lib/useWideScreen'

export type InterventionControls = {
  onPause: () => void
  onResume: () => void
  onSkipRound: () => void
}

type AdminBarProps = {
  room: RoomView
  controls: InterventionControls
  problem?: string
  /** Puts the buttons behind the small one on a large screen too, while the wall fills it. */
  compact?: boolean
  /** Stands in the menu of a phone, where the page has no other place for it. */
  accountField?: ReactNode
  /** Further controls of the room admin, such as the settings menu, at the end of the bar. */
  children?: ReactNode
}

/**
 * The controls of the room admin during the evening: a row of buttons on a large screen, behind one
 * small button on a phone, where the game needs the room (issue 287). Only "Fortsetzen" stands
 * there on its own, because nothing goes on without it.
 */
export function AdminBar({
  room,
  controls,
  problem,
  compact = false,
  accountField,
  children,
}: AdminBarProps) {
  const match = room.match!
  const wide = useWideScreen() && !compact
  const others = (
    <>
      {(!match.pause || isPassingMoment(match.pause)) && (
        <MenuButton onClick={controls.onPause}>Anhalten</MenuButton>
      )}
      {room.phase === 'ROUND' && (
        <MenuButton onClick={controls.onSkipRound}>Runde überspringen</MenuButton>
      )}
      <ChangeGame room={room} />
      {children}
    </>
  )

  return (
    <section
      aria-label="Bedienleiste Raum-Admin"
      className="flex flex-wrap items-center gap-2 md:gap-3"
    >
      {wide && <h2 className="sr-only">Raum-Admin</h2>}
      {/* After a question, "Weiter" stands next to the result instead. */}
      {match.pause && !match.pause.reading && !match.pause.standings && (
        // Once pressed, everyone is on the way back and the game goes on by itself.
        <Button onClick={controls.onResume} disabled={match.pause.endsAt !== null}>
          Fortsetzen
        </Button>
      )}
      {wide ? (
        others
      ) : (
        <PhoneMenu kind="admin">
          {others}
          {accountField}
          <LeaveRoomButton />
          <ReportMenuButton />
        </PhoneMenu>
      )}
      {problem && <Problem>{problem}</Problem>}
    </section>
  )
}
