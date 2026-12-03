import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { RoomView, Team, TeamScoreView } from '@/generated/messages'

export type ScoreControls = {
  onSetScore: (team: Team, points: number) => void
}

type PointsSectionProps = {
  room: RoomView
  controls: ScoreControls
}

export function PointsSection({ room, controls }: PointsSectionProps) {
  if (!room.match) {
    return <p className="text-sm text-muted-foreground">Punkte gibt es erst mit dem Abend.</p>
  }
  if (room.phase === 'RESULT') {
    return (
      <ul aria-label="Punktestand" className="flex flex-col gap-1">
        {room.match.scores.map((score) => (
          <li key={score.team} className="flex justify-between gap-2 font-medium">
            <span>{score.name}</span>
            <span className="tabular-nums">{score.points}</span>
          </li>
        ))}
      </ul>
    )
  }
  return (
    <div className="flex flex-col gap-3">
      {room.match.scores.map((score) => (
        <ScoreSetter
          key={`${score.team}-${score.points}`}
          score={score}
          onSetScore={controls.onSetScore}
        />
      ))}
    </div>
  )
}

type ScoreSetterProps = {
  score: TeamScoreView
  onSetScore: ScoreControls['onSetScore']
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
          required
          min={0}
          max={99_999}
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
