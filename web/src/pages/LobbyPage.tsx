import type { ReactNode } from 'react'
import { Logo } from '@/components/Logo'
import { Playlist } from '@/components/Playlist'
import { Problem } from '@/components/Problem'
import { RoomSettingsMenu, type SettingsControls } from '@/components/settings/RoomSettingsMenu'
import { Stage } from '@/components/Stage'
import { LitPanel } from '@/components/LitPanel'
import { TeamPodium } from '@/components/stage/TeamPodium'
import { Button } from '@/components/ui/button'
import type { RoomView, Team } from '@/generated/messages'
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

  return (
    <Stage>
      {/* On a phone everything stands in one column. From lg on the lobby takes three columns:
          room code, own team and the other teams side by side, below them the playlist over two
          columns and the actions in the third, so that a big screen shows it all without scrolling. */}
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-4 px-4 py-6 lg:grid lg:max-w-7xl lg:grid-cols-3 lg:content-center lg:gap-x-8 lg:gap-y-6 lg:px-8 lg:text-lg">
        {accountField && (
          <div className="self-end lg:col-start-3 lg:row-start-1 lg:self-center lg:justify-self-end">
            {accountField}
          </div>
        )}
        <Logo className="self-center text-5xl lg:col-span-2 lg:col-start-1 lg:row-start-1 lg:justify-self-start" />
        <LitPanel className="p-3 lg:col-start-1 lg:row-start-2 lg:self-end">
          <dl className="flex flex-col gap-1 px-2 py-3 text-center">
            <dt className="text-sm text-muted-foreground lg:text-base">Raum-Code</dt>
            <dd className="show-number text-6xl tracking-widest">{room.code}</dd>
            <dt className="mt-3 text-sm text-muted-foreground lg:text-base">Einladungslink</dt>
            <dd className="text-sm break-all select-all lg:text-base">
              {invitationLink(room.code)}
            </dd>
          </dl>
        </LitPanel>
        <div className="contents lg:col-start-2 lg:row-start-2 lg:block lg:self-end">
          <TeamPodium team={ownTeam} size="hero" />
        </div>
        <div className="contents lg:col-start-3 lg:row-start-2 lg:flex lg:flex-col lg:gap-4 lg:self-end">
          {otherTeams.map((team) => (
            <div key={team.id} className="flex flex-col gap-3">
              <TeamPodium team={team} size={wide ? 'hero' : 'compact'} />
              <Button
                variant="secondary"
                className="h-auto min-h-10 px-2 py-2 whitespace-normal"
                onClick={() => onChangeTeam(team.id)}
              >
                Zu {team.name} wechseln
              </Button>
            </div>
          ))}
        </div>
        <div className="contents lg:col-span-2 lg:col-start-1 lg:row-start-3 lg:block">
          <Playlist room={room} />
        </div>
        <div className="contents lg:col-start-3 lg:row-start-3 lg:flex lg:flex-col lg:gap-4">
          {viewerIsAdmin && (
            <RoomSettingsMenu room={room} controls={settingsControls} problem={problem} />
          )}
          {viewerIsAdmin && <Button onClick={onStartMatch}>Abend starten</Button>}
          {problem && <Problem>{problem}</Problem>}
          <Button variant="secondary" className="mt-auto lg:mt-0" onClick={onLeave}>
            Raum verlassen
          </Button>
        </div>
      </main>
    </Stage>
  )
}
