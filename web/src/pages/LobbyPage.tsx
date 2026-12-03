import { AvatarFigure } from '@/avatar/AvatarFigure'
import { Badge } from '@/components/Badge'
import { Logo } from '@/components/Logo'
import { Playlist } from '@/components/Playlist'
import { Problem } from '@/components/Problem'
import { RoomSettingsMenu, type SettingsControls } from '@/components/settings/RoomSettingsMenu'
import { Stage } from '@/components/Stage'
import { StageLights } from '@/components/StageLights'
import { Button } from '@/components/ui/button'
import { usePlayerEntered } from '@/connection/entrances'
import type { PlayerView, RoomView, Team, TeamView } from '@/generated/messages'
import { invitationLink } from '@/lib/invitation'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import { viewerIn } from '@/lib/viewer'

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

  return (
    <Stage>
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-4 px-4 py-6">
        <Logo className="self-center text-5xl" />
        <StageLights>
          <dl className="flex flex-col gap-1 p-5 text-center text-card-foreground">
            <dt className="text-sm text-muted-foreground">Raum-Code</dt>
            <dd className="font-display text-6xl tracking-widest text-gold">{room.code}</dd>
            <dt className="mt-3 text-sm text-muted-foreground">Einladungslink</dt>
            <dd className="text-sm break-all select-all">{invitationLink(room.code)}</dd>
          </dl>
        </StageLights>
        <div className="grid grid-cols-2 gap-3">
          {room.teams.map((team) => (
            <TeamPanel key={team.id} team={team} onChangeHere={() => onChangeTeam(team.id)} />
          ))}
        </div>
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

type TeamPanelProps = {
  team: TeamView
  onChangeHere: () => void
}

function TeamPanel({ team, onChangeHere }: TeamPanelProps) {
  const colours = TEAM_COLOURS[team.id]
  const isOwnTeam = team.players.some((player) => player.self)

  return (
    <section
      aria-label={`Team ${team.name}`}
      className={cn(
        'flex min-w-0 flex-col gap-3 rounded-lg border border-t-4 bg-card p-4 text-card-foreground',
        colours.panel,
      )}
    >
      <h2 className={cn('title-band font-display text-2xl tracking-wide uppercase', colours.name)}>
        {team.name}
      </h2>
      {team.players.length === 0 && (
        <p className="text-sm text-muted-foreground">Noch keine Spieler</p>
      )}
      <ul className="flex flex-col gap-3">
        {team.players.map((player) => (
          <Seat key={player.nickname} player={player} team={team.id} />
        ))}
      </ul>
      {!isOwnTeam && (
        <Button
          variant="outline"
          className="mt-auto h-auto min-h-10 px-2 py-2 whitespace-normal"
          onClick={onChangeHere}
        >
          Zu {team.name} wechseln
        </Button>
      )}
    </section>
  )
}

function Seat({ player, team }: { player: PlayerView; team: Team }) {
  const entered = usePlayerEntered(player.nickname)
  return (
    <li className={cn('flex flex-col items-start gap-1', entered && 'motion-safe:animate-pop')}>
      <div className="w-12">
        <AvatarFigure avatar={player.avatar} team={team} name={player.nickname} />
      </div>
      <span data-testid="nickname" className="max-w-full font-medium wrap-anywhere">
        {player.nickname}
      </span>
      {player.self && <Badge>Du</Badge>}
      {player.admin && <Badge>Raum-Admin</Badge>}
      {!player.connected && <Badge>Abwesend</Badge>}
    </li>
  )
}
