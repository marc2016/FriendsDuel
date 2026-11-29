import { useState } from 'react'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { RoomView, Team, TeamScoreView } from '@/generated/messages'

export type InterventionControls = {
  onPause: () => void
  onResume: () => void
  onSkipRound: () => void
  onSetScore: (team: Team, points: number) => void
  onRemovePlayer: (nickname: string) => void
  onMovePlayer: (nickname: string, team: Team) => void
}

type AdminBarProps = {
  room: RoomView
  controls: InterventionControls
  problem?: string
}

export function AdminBar({ room, controls, problem }: AdminBarProps) {
  const match = room.match!

  return (
    <section
      aria-label="Bedienleiste Raum-Admin"
      className="flex flex-col gap-3 rounded-lg border bg-card p-4 text-card-foreground"
    >
      <h2 className="font-display text-xl tracking-wide uppercase">Raum-Admin</h2>
      {match.pause ? (
        <Button onClick={controls.onResume}>Fortsetzen</Button>
      ) : (
        <Button variant="secondary" onClick={controls.onPause}>
          Anhalten
        </Button>
      )}
      {room.phase === 'ROUND' && (
        <Button variant="outline" onClick={controls.onSkipRound}>
          Runde überspringen
        </Button>
      )}
      {match.scores.map((score) => (
        <ScoreSetter
          key={`${score.team}-${score.points}`}
          score={score}
          onSetScore={controls.onSetScore}
        />
      ))}
      <ul className="flex flex-col gap-2">
        {room.teams.flatMap((team) => {
          const otherTeam = room.teams.find((other) => other.id !== team.id)!
          return team.players
            .filter((player) => !player.self)
            .map((player) => (
              <li key={player.nickname} className="flex flex-wrap items-center gap-2">
                <span className="min-w-0 flex-1 font-medium wrap-anywhere">{player.nickname}</span>
                {room.phase === 'ROUND_BREAK' && (
                  <Button
                    variant="outline"
                    size="sm"
                    aria-label={`${player.nickname} nach ${otherTeam.name} verschieben`}
                    onClick={() => controls.onMovePlayer(player.nickname, otherTeam.id)}
                  >
                    Nach {otherTeam.name}
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  aria-label={`${player.nickname} entfernen`}
                  onClick={() => controls.onRemovePlayer(player.nickname)}
                >
                  Entfernen
                </Button>
              </li>
            ))
        })}
      </ul>
      {room.phase === 'ROUND' && (
        <p className="text-sm text-muted-foreground">
          Spieler lassen sich erst nach der Runde verschieben.
        </p>
      )}
      {problem && <Problem>{problem}</Problem>}
    </section>
  )
}

type ScoreSetterProps = {
  score: TeamScoreView
  onSetScore: InterventionControls['onSetScore']
}

function ScoreSetter({ score, onSetScore }: ScoreSetterProps) {
  const [points, setPoints] = useState(String(score.points))
  const inputId = `score-${score.team}`

  return (
    <form
      className="flex items-end gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        onSetScore(score.team, Number(points))
      }}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <Label htmlFor={inputId}>Punktestand {score.name}</Label>
        <Input
          id={inputId}
          type="number"
          inputMode="numeric"
          value={points}
          onChange={(event) => setPoints(event.target.value)}
        />
      </div>
      <Button
        type="submit"
        variant="outline"
        className="h-12"
        aria-label={`Punktestand ${score.name} setzen`}
      >
        Setzen
      </Button>
    </form>
  )
}
