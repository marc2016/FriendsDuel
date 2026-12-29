import { Dialog } from 'radix-ui'
import { AdminBar, type InterventionControls } from '@/components/AdminBar'
import { ChangeGame } from '@/components/ChangeGame'
import { LeaveRoomButton } from '@/components/LeaveRoom'
import { PhoneMenu } from '@/components/PhoneMenu'
import { Problem } from '@/components/Problem'
import { ReportMenuButton } from '@/components/ReportProblem'
import { RoundPhoneView } from '@/components/RoundPhoneView'
import { RoomSettingsMenu, type SettingsControls } from '@/components/settings/RoomSettingsMenu'
import { Button } from '@/components/ui/button'
import type { RoomView } from '@/generated/messages'
import { useWideScreen } from '@/lib/useWideScreen'
import { directorIn } from '@/lib/viewer'
import { ROUND_TYPE_BLOCKS, type Act } from '@/rounds/roundTypes'

export type DirectorControls = {
  onStartMatch: () => void
  onCloseVote: () => void
  onCancelVote: () => void
  onStartNextRound: () => void
  onReturnToLobby: () => void
  onAct: Act
  interventions: InterventionControls
  settingsControls: SettingsControls
}

type DirectorBarProps = {
  room: RoomView
  controls: DirectorControls
  problem?: string
  /** Everything behind one small button, while the wall of the game fills the screen. */
  compact?: boolean
}

/**
 * The buttons of a room admin who does not play (issue 455). They lie at the bottom of the
 * spectator view, between the switches in its corners, on the device that shows the evening to all.
 */
export function DirectorBar({ room, controls, problem, compact = false }: DirectorBarProps) {
  const wide = useWideScreen() && !compact
  const inLobby = room.phase === 'LOBBY'
  // Once the role went to a player, this device only shows the evening.
  if (!directorIn(room)?.admin) {
    return <LeaveRoomButton />
  }

  const { interventions, settingsControls } = controls
  const settings = <RoomSettingsMenu room={room} controls={settingsControls} problem={problem} />
  const shownProblem = problem && <Problem>{problem}</Problem>

  if (room.phase === 'VOTE') {
    return (
      <>
        {room.vote!.closed ? (
          <Button onClick={controls.onStartMatch}>Abend beginnen</Button>
        ) : (
          <Button onClick={controls.onCloseVote}>Abstimmung beenden</Button>
        )}
        <Button variant="secondary" onClick={controls.onCancelVote}>
          {room.vote!.closed ? 'Zurück in die Lobby' : 'Abbrechen'}
        </Button>
        <LeaveRoomButton icon />
        {shownProblem}
      </>
    )
  }

  if (inLobby || room.phase === 'RESULT') {
    const others = (
      <>
        <ChangeGame room={room} />
        {settings}
        <LeaveRoomButton />
      </>
    )
    return (
      <>
        {inLobby ? (
          <Button onClick={controls.onStartMatch}>
            {room.choice.chooser === 'PLAYERS' ? 'Abstimmung starten' : 'Abend starten'}
          </Button>
        ) : (
          <Button onClick={controls.onReturnToLobby}>Zurück in die Lobby</Button>
        )}
        {wide ? (
          others
        ) : (
          <PhoneMenu kind="admin">
            {others}
            <ReportMenuButton />
          </PhoneMenu>
        )}
        {shownProblem}
      </>
    )
  }

  const match = room.match!
  return (
    <>
      {match.pause?.standings && <Button onClick={interventions.onResume}>Weiter</Button>}
      {room.phase === 'ROUND_BREAK' && !match.pause && (
        <Button onClick={controls.onStartNextRound}>
          {match.upcoming === null ? 'Rad drehen' : 'Nächste Runde starten'}
        </Button>
      )}
      <LateAcceptance room={room} onAct={controls.onAct} problem={problem} inBar={wide} />
      <AdminBar room={room} controls={interventions} problem={problem} compact={compact}>
        {settings}
      </AdminBar>
      {wide && <LeaveRoomButton icon />}
    </>
  )
}

/**
 * What only the room admin decides within a game: that an answer counts after all. The spectator
 * view has no buttons for it, so they come from the view of a player.
 */
function LateAcceptance({
  room,
  onAct,
  problem,
  inBar,
}: {
  room: RoomView
  onAct: Act
  problem?: string
  inBar: boolean
}) {
  const round = room.phase === 'ROUND' ? room.match!.round : null
  if (!round?.allowedActions.includes('ACCEPT_ANSWER')) return null
  const Choices = ROUND_TYPE_BLOCKS[round.roundType]?.taskPanel?.Choices
  if (Choices && inBar) {
    return <Choices content={round.content} allowedActions={round.allowedActions} act={onAct} />
  }
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <Button variant="secondary">Antwort anerkennen</Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-(--outline)/80" />
        <Dialog.Content
          aria-describedby={undefined}
          className="panel fixed inset-4 z-50 m-auto flex h-fit max-h-[calc(100dvh-2rem)] max-w-3xl flex-col gap-4 overflow-y-auto p-4"
        >
          <header className="flex items-center gap-3">
            <Dialog.Title className="flex-1 font-display text-2xl tracking-widest text-gold uppercase">
              Antwort anerkennen
            </Dialog.Title>
            <Dialog.Close asChild>
              <Button variant="secondary">Schließen</Button>
            </Dialog.Close>
          </header>
          <RoundPhoneView round={round} act={onAct} problem={problem} teams={room.teams} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
