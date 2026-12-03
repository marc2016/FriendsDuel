import { Button } from '@/components/ui/button'
import type { PlayerView, RoomView, Team, TeamView } from '@/generated/messages'

export type PlayerControls = {
  onRemovePlayer: (nickname: string) => void
  onMovePlayer: (nickname: string, team: Team) => void
}

type PlayersSectionProps = {
  room: RoomView
  controls: PlayerControls
}

export function PlayersSection({ room, controls }: PlayersSectionProps) {
  const movable = room.phase !== 'ROUND'

  return (
    <div className="flex flex-col gap-4">
      {!movable && (
        <p className="text-sm text-muted-foreground">
          Spieler lassen sich erst nach der Runde verschieben.
        </p>
      )}
      {room.teams.map((team) => {
        const otherTeam = room.teams.find((other) => other.id !== team.id)!
        return (
          <section
            key={team.id}
            aria-label={`Spieler ${team.name}`}
            className="flex flex-col gap-2"
          >
            <h3 className="font-display text-xl tracking-wide uppercase">{team.name}</h3>
            <ul className="flex flex-col gap-2">
              {team.players
                .filter((player) => !player.self)
                .map((player) => (
                  <li key={player.nickname} className="flex flex-wrap items-center gap-2">
                    <span className="min-w-0 flex-1 font-medium wrap-anywhere">
                      {player.nickname}
                    </span>
                    <PlayerActions
                      player={player}
                      otherTeam={otherTeam}
                      controls={controls}
                      movable={movable}
                    />
                  </li>
                ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}

type PlayerActionsProps = {
  player: PlayerView
  otherTeam: TeamView
  controls: PlayerControls
  movable: boolean
}

function PlayerActions({ player, otherTeam, controls, movable }: PlayerActionsProps) {
  return (
    <>
      <Button
        variant="outline"
        size="sm"
        disabled={!movable}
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
