import { useState } from 'react'
import { Button } from '@/components/ui/button'
import type { BotLevel, PlayerView, RoomView, Team, TeamView } from '@/generated/messages'

export const BOT_LEVELS: Record<BotLevel, string> = {
  EASY: 'Leicht',
  MEDIUM: 'Mittel',
  HARD: 'Schwer',
}

export type PlayerControls = {
  onAddBot: (level: BotLevel, team: Team | null) => void
  onRemovePlayer: (nickname: string) => void
  onMovePlayer: (nickname: string, team: Team) => void
  onHandOverAdmin: (nickname: string) => void
}

type PlayersSectionProps = {
  room: RoomView
  controls: PlayerControls
}

export function PlayersSection({ room, controls }: PlayersSectionProps) {
  const movable = room.phase !== 'ROUND'
  const someoneAway = room.teams.some((team) =>
    team.players.some((player) => !player.self && !player.connected),
  )

  return (
    <div className="flex flex-col gap-4">
      {!movable && (
        <p className="text-sm text-muted-foreground">
          Spieler lassen sich erst nach der Runde verschieben.
        </p>
      )}
      {someoneAway && (
        <p className="text-sm text-muted-foreground">
          Die Rolle Raum-Admin kann nur an verbundene Spieler gehen.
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
                      {player.bot && (
                        <span className="ml-2 text-xs text-muted-foreground uppercase">
                          Bot · {BOT_LEVELS[player.bot]}
                        </span>
                      )}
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
      {room.phase === 'LOBBY' && <AddBot room={room} onAddBot={controls.onAddBot} />}
    </div>
  )
}

const BOT_TEAMS: { team: Team | null; name: string }[] = [
  { team: 'RED', name: 'Rot' },
  { team: 'BLUE', name: 'Blau' },
  { team: null, name: 'Auto' },
]

// The room admin brings in bots in the lobby, with a level and a team or the smaller team. The
// games of the room show whether bots play along in them.
function AddBot({ room, onAddBot }: { room: RoomView; onAddBot: PlayerControls['onAddBot'] }) {
  const [level, setLevel] = useState<BotLevel>('MEDIUM')
  const [team, setTeam] = useState<Team | null>(null)
  const games = room.roundTypes.filter((roundType) => roundType.offered)
  const full = room.teams.flatMap((each) => each.players).length >= room.maxPlayers

  return (
    <section
      aria-label="Bot dazuholen"
      className="flex flex-col gap-3 rounded-md border-2 border-bot p-3"
    >
      <h3 className="font-display text-xl tracking-wide text-bot uppercase">+ Bot dazuholen</h3>
      <div role="group" aria-label="Stärke" className="grid grid-cols-3 gap-2">
        {(Object.keys(BOT_LEVELS) as BotLevel[]).map((each) => (
          <Button
            key={each}
            size="sm"
            variant={level === each ? 'default' : 'outline'}
            aria-pressed={level === each}
            onClick={() => setLevel(each)}
          >
            {BOT_LEVELS[each]}
          </Button>
        ))}
      </div>
      <div role="group" aria-label="Team des Bots" className="grid grid-cols-3 gap-2">
        {BOT_TEAMS.map((each) => (
          <Button
            key={each.name}
            size="sm"
            variant={team === each.team ? 'default' : 'outline'}
            aria-pressed={team === each.team}
            onClick={() => setTeam(each.team)}
          >
            {each.name}
          </Button>
        ))}
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">Spielt mit in:</p>
        <ul aria-label="Spiele für Bots" className="flex flex-wrap gap-1">
          {games.map((game) => (
            <li
              key={game.id}
              className={
                game.botsCanPlay
                  ? 'bg-bot/20 px-2 py-0.5 text-sm text-bot'
                  : 'px-2 py-0.5 text-sm text-muted-foreground line-through'
              }
            >
              {game.name}
              {!game.botsCanPlay && <span className="sr-only"> (Bots setzen aus)</span>}
            </li>
          ))}
        </ul>
      </div>
      <Button
        disabled={full}
        className="bg-bot text-ink hover:bg-bot/90"
        onClick={() => onAddBot(level, team)}
      >
        Bot hinzufügen
      </Button>
      {full && <p className="text-sm text-muted-foreground">Der Raum ist voll.</p>}
    </section>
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
      {!player.bot && (
        <Button
          variant="outline"
          size="sm"
          disabled={!player.connected}
          aria-label={`${player.nickname} zum Raum-Admin machen`}
          onClick={() => controls.onHandOverAdmin(player.nickname)}
        >
          Zum Raum-Admin machen
        </Button>
      )}
    </>
  )
}
