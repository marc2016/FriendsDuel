import { useState, type ReactNode } from 'react'
import { ChangeGame } from '@/components/ChangeGame'
import { FooterBar } from '@/components/FooterBar'
import { InvitationQrCode } from '@/components/InvitationQrCode'
import { LeaveRoomButton } from '@/components/LeaveRoom'
import { MenuButton, PhoneMenu } from '@/components/PhoneMenu'
import { MusicSwitch } from '@/components/MusicSwitch'
import { ReportFlag, ReportMenuButton } from '@/components/ReportProblem'
import { Problem } from '@/components/Problem'
import { RoomSettingsMenu, type SettingsControls } from '@/components/settings/RoomSettingsMenu'
import { CopyLink, ShareLink } from '@/components/ShareLink'
import { ShowSoundSwitch } from '@/components/ShowSoundSwitch'
import { SpectatorCount } from '@/components/SpectatorCount'
import { Stage } from '@/components/Stage'
import { LobbyHost } from '@/components/stage/LobbyHost'
import { freeSeatsIn, lobbyLine } from '@/components/stage/lobbyLine'
import { ProgrammeWall } from '@/components/stage/ProgrammeWall'
import { TeamPodium } from '@/components/stage/TeamPodium'
import { Button } from '@/components/ui/button'
import type { RoomView, Team } from '@/generated/messages'
import { invitationLink } from '@/lib/invitation'
import { useWideScreen } from '@/lib/useWideScreen'
import { cn } from '@/lib/utils'
import { ownTeamIn, viewerIn } from '@/lib/viewer'
import { StudioBackdrop } from '@/looks/studioRoom/StudioBackdrop'

type LobbyPageProps = {
  room: RoomView
  onChangeTeam: (team: Team) => void
  onStartMatch: () => void
  settingsControls: SettingsControls
  accountField?: ReactNode
  problem?: string
}

// On a phone both desks stand side by side while every figure is still easy to see; larger teams
// get the whole width, and from this many on two rows of figures.
const MOST_SIDE_BY_SIDE = 3
const MOST_IN_ONE_ROW = 6

/**
 * The lobby in the studio (issues 205 and 213): the games of the evening on the wall, red on the
 * left and blue on the right at their desks. A large screen has the buttons and the invitation in
 * the bar at the bottom, a phone below the desks.
 */
export function LobbyPage({
  room,
  onChangeTeam,
  onStartMatch,
  settingsControls,
  accountField,
  problem,
}: LobbyPageProps) {
  const viewerIsAdmin = viewerIn(room).admin
  const ownTeam = ownTeamIn(room)
  const wide = useWideScreen()
  const largestTeam = Math.max(...room.teams.map((team) => team.players.length))

  const start = viewerIsAdmin && (
    <>
      <Button className="max-md:h-12 max-md:flex-1" onClick={onStartMatch}>
        {room.choice.chooser === 'PLAYERS' ? 'Abstimmung starten' : 'Abend starten'}
      </Button>
      <ChangeGame room={room} className="max-md:h-12 max-md:flex-1" />
    </>
  )
  const others = (
    <>
      {viewerIsAdmin && (
        <RoomSettingsMenu room={room} controls={settingsControls} problem={problem} />
      )}
      {room.teams
        .filter((team) => team !== ownTeam)
        .map((team) => (
          <MenuButton key={team.id} onClick={() => onChangeTeam(team.id)}>
            Zu {team.name} wechseln
          </MenuButton>
        ))}
    </>
  )
  const size = wide || largestTeam <= MOST_IN_ONE_ROW ? 'desk' : 'hero'
  const podiums = room.teams.map((team) => (
    <TeamPodium
      key={team.id}
      team={team}
      size={size}
      freeSeats={size === 'desk' ? freeSeatsIn(room, team.id) : 0}
    />
  ))

  return (
    <Stage backdrop={<StudioBackdrop room={room} calm />}>
      <main
        data-testid="own-studio"
        className="own-studio own-lobby mx-auto flex min-h-[calc(100dvh-var(--footer-height,0px))] w-full max-w-md flex-col gap-3 px-4 pt-3 pb-1 md:max-w-7xl md:px-8 md:py-4"
      >
        <ProgrammeWall
          room={room}
          corner={
            wide ? (
              <div className="flex items-center gap-2">
                <MusicSwitch />
                {accountField}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <MusicSwitch />
                {accountField}
                <PhoneMenu
                  key={viewerIsAdmin ? 'admin' : 'player'}
                  kind={viewerIsAdmin ? 'admin' : 'player'}
                >
                  {others}
                  <ReportMenuButton />
                </PhoneMenu>
              </div>
            )
          }
        />
        {problem && <Problem>{problem}</Problem>}
        {wide ? (
          <div className="own-studio-teams">
            {podiums}
            <LobbyHost room={room} />
          </div>
        ) : (
          <>
            <PhoneInvitation code={room.code} />
            <div className={cn('grid gap-3', largestTeam <= MOST_SIDE_BY_SIDE && 'grid-cols-2')}>
              {podiums}
            </div>
            <p className="text-center">
              <span className="bg-ink px-2 py-0.5">{lobbyLine(room)}</span>
            </p>
            {/* In sight, not in the menu: someone in the wrong room looks for it here (issue 462). */}
            <LeaveRoomButton size="sm" className="-mt-1 self-center" />
          </>
        )}
      </main>
      <FooterBar
        start={
          wide ? (
            <>
              {start}
              {others}
              <LeaveRoomButton />
            </>
          ) : (
            start
          )
        }
        end={
          wide && (
            <>
              <SpectatorCount />
              <ShowSoundSwitch />
              <ReportFlag />
              <Invitation code={room.code} wide />
            </>
          )
        }
      />
    </Stage>
  )
}

// On a phone a neon sign in the studio with the code alone; QR code and link unfold on demand.
function PhoneInvitation({ code }: { code: string }) {
  const [unfolded, setUnfolded] = useState(false)
  return (
    <div className="phone-invitation" data-unfolded={unfolded || undefined}>
      <Invitation code={code} />
      <Button
        variant="secondary"
        size="sm"
        aria-expanded={unfolded}
        onClick={() => setUnfolded((now) => !now)}
      >
        {unfolded ? 'Weniger' : 'QR-Code'}
      </Button>
    </div>
  )
}

// On a large screen the end of the bar at the bottom.
function Invitation({ code, wide }: { code: string; wide?: boolean }) {
  return (
    <div className="room-invitation">
      <InvitationQrCode code={code} />
      <div className="room-invitation-text">
        <dl>
          <div>
            <dt>Raum-Code</dt>
            <dd className="show-number room-invitation-code">{code}</dd>
          </div>
          <div>
            <dt>Einladungslink</dt>
            <dd className="break-all select-all">{invitationLink(code)}</dd>
          </div>
        </dl>
        {wide ? <CopyLink code={code} /> : <ShareLink code={code} />}
      </div>
    </div>
  )
}
