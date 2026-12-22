import type { ReactNode } from 'react'
import { Logo } from '@/components/Logo'
import { Playlist } from '@/components/Playlist'
import { Problem } from '@/components/Problem'
import { RoomSettingsMenu, type SettingsControls } from '@/components/settings/RoomSettingsMenu'
import { Stage } from '@/components/Stage'
import { LitPanel } from '@/components/LitPanel'
import { TeamPodium } from '@/components/stage/TeamPodium'
import { Button } from '@/components/ui/button'
import type { RoomView, Team, TeamView } from '@/generated/messages'
import { invitationLink } from '@/lib/invitation'
import { useWideScreen } from '@/lib/useWideScreen'
import { ownTeamIn, viewerIn } from '@/lib/viewer'

type LobbyPageProps = {
  room: RoomView
  onChangeTeam: (team: Team) => void
  onLeave: () => void
  onStartMatch: () => void
  settingsControls: SettingsControls
  accountField?: ReactNode
  problem?: string
}

export function LobbyPage({
  room,
  onChangeTeam,
  onLeave,
  onStartMatch,
  settingsControls,
  accountField,
  problem,
}: LobbyPageProps) {
  const viewerIsAdmin = viewerIn(room).admin
  const ownTeam = ownTeamIn(room)
  const otherTeams = room.teams.filter((team) => team !== ownTeam)
  // Beside the own team on a big screen the other teams have the same room, so they stand as big.
  const wide = useWideScreen()

  // On a big screen the desks of both teams stand on one line with the room code, so changing the
  // team moves to the other buttons (issue 208).
  const changeTo = (team: TeamView) => (
    <Button
      key={team.id}
      variant="secondary"
      className="h-auto min-h-10 px-2 py-2 whitespace-normal"
      onClick={() => onChangeTeam(team.id)}
    >
      Zu {team.name} wechseln
    </Button>
  )

  return (
    <Stage>
      {/* On a phone everything stands in one column. From md on, every screen but a phone, the lobby takes three columns:
          room code, own team and the other teams side by side, below them the playlist over two
          columns and the actions in the third, so that a big screen shows it all without scrolling. */}
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-4 px-4 py-6 md:grid md:max-w-7xl md:grid-cols-3 md:content-center md:gap-x-8 md:gap-y-3 md:px-8 md:py-3 md:text-lg">
        {accountField && (
          <div className="self-end md:col-start-3 md:row-start-1 md:self-center md:justify-self-end">
            {accountField}
          </div>
        )}
        <Logo className="self-center text-5xl md:col-span-2 md:col-start-1 md:row-start-1 md:justify-self-start" />
        <LitPanel className="p-3 md:col-start-1 md:row-start-2 md:self-end">
          <dl className="flex flex-col gap-1 px-2 py-3 text-center">
            <dt className="text-sm text-muted-foreground md:text-base">Raum-Code</dt>
            <dd className="show-number text-6xl tracking-widest">{room.code}</dd>
            <dt className="mt-3 text-sm text-muted-foreground md:text-base">Einladungslink</dt>
            <dd className="text-sm break-all select-all md:text-base">
              {invitationLink(room.code)}
            </dd>
          </dl>
        </LitPanel>
        <div className="contents md:col-start-2 md:row-start-2 md:block md:self-end">
          <TeamPodium team={ownTeam} size="hero" />
        </div>
        <div className="contents md:col-start-3 md:row-start-2 md:flex md:flex-col md:gap-4 md:self-end">
          {otherTeams.map((team) => (
            <div key={team.id} className="flex flex-col gap-3">
              <TeamPodium team={team} size={wide ? 'hero' : 'compact'} />
              {!wide && changeTo(team)}
            </div>
          ))}
        </div>
        <div className="contents md:col-span-2 md:col-start-1 md:row-start-3 md:grid">
          <Playlist room={room} />
        </div>
        <div className="contents md:col-start-3 md:row-start-3 md:flex md:flex-col md:gap-3">
          {wide && otherTeams.map(changeTo)}
          {viewerIsAdmin && (
            <RoomSettingsMenu room={room} controls={settingsControls} problem={problem} />
          )}
          {viewerIsAdmin && <Button onClick={onStartMatch}>Abend starten</Button>}
          {problem && <Problem>{problem}</Problem>}
          <Button variant="secondary" className="mt-auto" onClick={onLeave}>
            Raum verlassen
          </Button>
        </div>
      </main>
    </Stage>
  )
}
