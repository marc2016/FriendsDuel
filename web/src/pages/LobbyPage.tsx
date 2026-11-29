import type { ReactNode } from 'react'
import { Badge } from '@/components/Badge'
import { Playlist, type PlaylistControls } from '@/components/Playlist'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import type { PlayerView, RoomView, Team, TeamView } from '@/generated/messages'
import { invitationLink } from '@/lib/invitation'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'

type AdminControls = {
  onRemovePlayer: (nickname: string) => void
  onMovePlayer: (nickname: string, team: Team) => void
}

type LobbyPageProps = AdminControls &
  PlaylistControls & {
    room: RoomView
    onChangeTeam: (team: Team) => void
    onLeave: () => void
    onStartMatch: () => void
    problem?: string
  }

export function LobbyPage({
  room,
  onChangeTeam,
  onLeave,
  onRemovePlayer,
  onMovePlayer,
  onStartMatch,
  problem,
  ...playlistControls
}: LobbyPageProps) {
  const viewerIsAdmin = room.teams.some((team) =>
    team.players.some((player) => player.self && player.admin),
  )

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-4 px-4 py-6">
      <dl className="flex flex-col gap-1 rounded-lg border bg-card p-5 text-center text-card-foreground">
        <dt className="text-sm text-muted-foreground">Raum-Code</dt>
        <dd className="font-mono text-5xl font-extrabold tracking-widest">{room.code}</dd>
        <dt className="mt-3 text-sm text-muted-foreground">Einladungslink</dt>
        <dd className="text-sm break-all select-all">{invitationLink(room.code)}</dd>
      </dl>
      <div className="grid grid-cols-2 gap-3">
        {room.teams.map((team) => (
          <TeamPanel
            key={team.id}
            team={team}
            otherTeam={room.teams.find((other) => other.id !== team.id)!}
            onChangeHere={() => onChangeTeam(team.id)}
            adminControls={viewerIsAdmin ? { onRemovePlayer, onMovePlayer } : undefined}
          />
        ))}
      </div>
      <Playlist room={room} controls={viewerIsAdmin ? playlistControls : undefined} />
      {viewerIsAdmin && <Button onClick={onStartMatch}>Abend starten</Button>}
      {problem && <Problem>{problem}</Problem>}
      <Button variant="secondary" className="mt-auto" onClick={onLeave}>
        Raum verlassen
      </Button>
    </main>
  )
}

type TeamPanelProps = {
  team: TeamView
  otherTeam: TeamView
  onChangeHere: () => void
  adminControls?: AdminControls
}

function TeamPanel({ team, otherTeam, onChangeHere, adminControls }: TeamPanelProps) {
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
      <h2 className={cn('text-xl font-extrabold', colours.name)}>{team.name}</h2>
      {team.players.length === 0 && (
        <p className="text-sm text-muted-foreground">Noch keine Spieler</p>
      )}
      <ul className="flex flex-col gap-3">
        {team.players.map((player) => (
          <Seat key={player.nickname} player={player}>
            {adminControls && !player.self && (
              <SeatActions player={player} otherTeam={otherTeam} controls={adminControls} />
            )}
          </Seat>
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

function Seat({ player, children }: { player: PlayerView; children?: ReactNode }) {
  return (
    <li className="flex flex-col items-start gap-1">
      <span data-testid="nickname" className="max-w-full font-medium wrap-anywhere">
        {player.nickname}
      </span>
      {player.self && <Badge>Du</Badge>}
      {player.admin && <Badge>Raum-Admin</Badge>}
      {!player.connected && <Badge>Abwesend</Badge>}
      {children}
    </li>
  )
}

type SeatActionsProps = {
  player: PlayerView
  otherTeam: TeamView
  controls: AdminControls
}

function SeatActions({ player, otherTeam, controls }: SeatActionsProps) {
  return (
    <>
      <Button
        variant="outline"
        size="sm"
        aria-label={`${player.nickname} nach ${otherTeam.name} verschieben`}
        onClick={() => controls.onMovePlayer(player.nickname, otherTeam.id)}
      >
        Nach {otherTeam.name}
      </Button>
      <Button
        variant="outline"
        size="sm"
        aria-label={`${player.nickname} entfernen`}
        onClick={() => controls.onRemovePlayer(player.nickname)}
      >
        Entfernen
      </Button>
    </>
  )
}
