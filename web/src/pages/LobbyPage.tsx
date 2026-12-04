import { Logo } from '@/components/Logo'
import { Playlist } from '@/components/Playlist'
import { Problem } from '@/components/Problem'
import { RoomSettingsMenu, type SettingsControls } from '@/components/settings/RoomSettingsMenu'
import { Stage } from '@/components/Stage'
import { StageLights } from '@/components/StageLights'
import { LedWall } from '@/components/stage/LedWall'
import { TeamPodium } from '@/components/stage/TeamPodium'
import { Button } from '@/components/ui/button'
import type { RoomView, Team } from '@/generated/messages'
import { invitationLink } from '@/lib/invitation'
import { ownTeamIn, viewerIn } from '@/lib/viewer'

type LobbyPageProps = {
  room: RoomView
  onChangeTeam: (team: Team) => void
  onLeave: () => void
  onStartMatch: () => void
  settingsControls: SettingsControls
  problem?: string
}

export function LobbyPage({
  room,
  onChangeTeam,
  onLeave,
  onStartMatch,
  settingsControls,
  problem,
}: LobbyPageProps) {
  const viewerIsAdmin = viewerIn(room).admin
  const ownTeam = ownTeamIn(room)
  const otherTeams = room.teams.filter((team) => team !== ownTeam)

  return (
    <Stage>
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-4 px-4 py-6">
        <Logo className="self-center text-5xl" />
        <StageLights className="p-3">
          <LedWall>
            <dl className="flex flex-col gap-1 px-2 py-3 text-center">
              <dt className="text-sm text-muted-foreground">Raum-Code</dt>
              <dd className="font-display text-6xl tracking-widest text-gold">{room.code}</dd>
              <dt className="mt-3 text-sm text-muted-foreground">Einladungslink</dt>
              <dd className="text-sm break-all select-all">{invitationLink(room.code)}</dd>
            </dl>
          </LedWall>
        </StageLights>
        <TeamPodium team={ownTeam} size="hero" />
        {otherTeams.map((team) => (
          <div key={team.id} className="flex flex-col gap-3">
            <TeamPodium team={team} size="compact" />
            <Button
              variant="outline"
              className="h-auto min-h-10 px-2 py-2 whitespace-normal"
              onClick={() => onChangeTeam(team.id)}
            >
              Zu {team.name} wechseln
            </Button>
          </div>
        ))}
        <Playlist room={room} />
        {viewerIsAdmin && (
          <RoomSettingsMenu room={room} controls={settingsControls} problem={problem} />
        )}
        {viewerIsAdmin && <Button onClick={onStartMatch}>Abend starten</Button>}
        {problem && <Problem>{problem}</Problem>}
        <Button variant="secondary" className="mt-auto" onClick={onLeave}>
          Raum verlassen
        </Button>
      </main>
    </Stage>
  )
}
