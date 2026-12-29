import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { AiKeysSection, type AiKeyControls } from './AiKeysSection'
import type { BotLevel, PlayerView, RoomView, Team, TeamView } from '@/generated/messages'
import { BOT_LEVELS, RULE_LEVELS, THINKING_LEVELS, thinks } from '@/lib/botLevels'

export type PlayerControls = {
  onAddBot: (level: BotLevel, team: Team | null) => void
  onRemovePlayer: (nickname: string) => void
  onMovePlayer: (nickname: string, team: Team) => void
  onHandOverAdmin: (nickname: string) => void
  aiKeys: AiKeyControls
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
      <Directors room={room} onHandOverAdmin={controls.onHandOverAdmin} />
      {room.phase === 'LOBBY' && <AddBot room={room} onAddBot={controls.onAddBot} />}
      <AiKeysSection controls={controls.aiKeys} />
    </div>
  )
}

// Whoever runs the room without playing, such as the television, can get the role back.
function Directors({
  room,
  onHandOverAdmin,
}: { room: RoomView } & Pick<PlayerControls, 'onHandOverAdmin'>) {
  const others = room.directors.filter((director) => !director.self)
  if (others.length === 0) return null
  return (
    <section aria-label="Ohne Mitspielen dabei" className="flex flex-col gap-2">
      <h3 className="font-display text-xl tracking-wide uppercase">Ohne Mitspielen dabei</h3>
      <ul className="flex flex-col gap-2">
        {others.map((director) => (
          <li key={director.nickname} className="flex flex-wrap items-center gap-2">
            <span className="min-w-0 flex-1 font-medium">{director.nickname}</span>
            <Button
              variant="secondary"
              size="sm"
              disabled={!director.connected}
              aria-label={`${director.nickname} zum Raum-Admin machen`}
              onClick={() => onHandOverAdmin(director.nickname)}
            >
              Zum Raum-Admin machen
            </Button>
          </li>
        ))}
      </ul>
    </section>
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
  const thinkingOffered = room.roundTypes.some((roundType) => roundType.thinkingBotsCanPlay)
  const plays = (game: (typeof games)[number]) =>
    thinks(level) ? game.thinkingBotsCanPlay : game.botsCanPlay
  const full = room.teams.flatMap((each) => each.players).length >= room.maxPlayers

  return (
    <section
      aria-label="Bot dazuholen"
      className="flex flex-col gap-3 rounded-md border-2 border-bot p-3"
    >
      <h3 className="font-display text-xl tracking-wide text-bot uppercase">+ Bot dazuholen</h3>
      <div role="group" aria-label="Stärke" className="grid grid-cols-3 gap-2">
        {RULE_LEVELS.map((each) => (
          <Button
            key={each}
            size="sm"
            variant={level === each ? 'default' : 'secondary'}
            aria-pressed={level === each}
            onClick={() => setLevel(each)}
          >
            {BOT_LEVELS[each]}
          </Button>
        ))}
      </div>
      {thinkingOffered && (
        <div role="group" aria-label="KI-Bots" className="flex flex-col gap-2">
          <p className="text-sm text-muted-foreground">
            KI-Bots denken mit: sie stellen Fragen, geben Tipps, bluffen und zeichnen.
          </p>
          <div className="grid grid-cols-3 gap-2">
            {THINKING_LEVELS.map((each) => (
              <Button
                key={each.level}
                size="sm"
                variant={level === each.level ? 'default' : 'secondary'}
                aria-pressed={level === each.level}
                aria-label={`KI ${each.name}`}
                title={each.hint}
                onClick={() => setLevel(each.level)}
              >
                {each.name}
              </Button>
            ))}
          </div>
        </div>
      )}
      <div role="group" aria-label="Team des Bots" className="grid grid-cols-3 gap-2">
        {BOT_TEAMS.map((each) => (
          <Button
            key={each.name}
            size="sm"
            variant={team === each.team ? 'default' : 'secondary'}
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
                plays(game)
                  ? 'bg-bot/20 px-2 py-0.5 text-sm text-bot'
                  : 'px-2 py-0.5 text-sm text-muted-foreground line-through'
              }
            >
              {game.name}
              {!plays(game) && <span className="sr-only"> (Bots setzen aus)</span>}
            </li>
          ))}
        </ul>
      </div>
      <Button disabled={full} onClick={() => onAddBot(level, team)}>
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
        variant="secondary"
        size="sm"
        disabled={!movable}
        aria-label={`${player.nickname} nach ${otherTeam.name} verschieben`}
        onClick={() => controls.onMovePlayer(player.nickname, otherTeam.id)}
      >
        Nach {otherTeam.name}
      </Button>
      <Button
        variant="danger"
        size="sm"
        aria-label={`${player.nickname} entfernen`}
        onClick={() => controls.onRemovePlayer(player.nickname)}
      >
        Entfernen
      </Button>
      {!player.bot && (
        <Button
          variant="secondary"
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
