import type { PlayerView, RoomView, Team, TeamView } from '@/generated/messages'
import { cn } from '@/lib/utils'

const TEAM_COLOURS: Record<Team, { panel: string; name: string }> = {
  RED: { panel: 'border-t-team-red', name: 'text-team-red-soft' },
  BLUE: { panel: 'border-t-team-blue', name: 'text-team-blue-soft' },
}

type LobbyPageProps = {
  room: RoomView
}

export function LobbyPage({ room }: LobbyPageProps) {
  const invitationLink = `${window.location.origin}/r/${room.code}`

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-4 px-4 py-6">
      <header className="flex flex-col gap-1 rounded-lg border bg-card p-5 text-center text-card-foreground">
        <p className="text-sm text-muted-foreground">Raum-Code</p>
        <p aria-label="Raum-Code" className="font-mono text-5xl font-extrabold tracking-widest">
          {room.code}
        </p>
        <p className="mt-3 text-sm text-muted-foreground">Einladungslink</p>
        <p aria-label="Einladungslink" className="text-sm break-all select-all">
          {invitationLink}
        </p>
      </header>
      <div className="grid grid-cols-2 gap-3">
        {room.teams.map((team) => (
          <TeamPanel key={team.id} team={team} />
        ))}
      </div>
    </main>
  )
}

function TeamPanel({ team }: { team: TeamView }) {
  const colours = TEAM_COLOURS[team.id]

  return (
    <section
      aria-label={`Team ${team.name}`}
      data-team={team.id}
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
          <Seat key={player.nickname} player={player} />
        ))}
      </ul>
    </section>
  )
}

function Seat({ player }: { player: PlayerView }) {
  return (
    <li className="flex flex-col items-start gap-1">
      <span data-testid="nickname" className="max-w-full font-medium wrap-anywhere">
        {player.nickname}
      </span>
      {player.self && <Badge>Du</Badge>}
      {player.admin && <Badge>Raum-Admin</Badge>}
    </li>
  )
}

function Badge({ children }: { children: string }) {
  return (
    <span className="rounded bg-secondary px-1.5 py-0.5 text-xs text-secondary-foreground">
      {children}
    </span>
  )
}
