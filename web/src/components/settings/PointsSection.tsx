import { useState } from 'react'
import { HowOftenItCounts } from '@/components/HowOftenItCounts'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { signedAmount } from '@/lib/signedAmount'
import type { MatchView, RoomView, Team, TeamScoreView } from '@/generated/messages'

export type ScoreControls = {
  onCorrectScore: (team: Team, amount: number) => void
}

type PointsSectionProps = {
  room: RoomView
  controls: ScoreControls
}

export function PointsSection({ room, controls }: PointsSectionProps) {
  if (!room.match) {
    return <p className="text-sm text-muted-foreground">Punkte gibt es erst mit dem Abend.</p>
  }
  return (
    <div className="flex flex-col gap-3">
      <Overview match={room.match} roundRunning={room.phase === 'ROUND'} />
      <Corrections match={room.match} />
      {room.phase !== 'RESULT' && (
        <ScoreCorrector scores={room.match.scores} onCorrectScore={controls.onCorrectScore} />
      )}
    </div>
  )
}

type ScoreCorrectorProps = {
  scores: TeamScoreView[]
  onCorrectScore: ScoreControls['onCorrectScore']
}

function ScoreCorrector({ scores, onCorrectScore }: ScoreCorrectorProps) {
  const [team, setTeam] = useState<Team>(scores[0].team)
  const [amount, setAmount] = useState('')

  return (
    <form
      aria-label="Punkte korrigieren"
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        onCorrectScore(team, Number(amount))
        setAmount('')
      }}
    >
      <div className="flex flex-col gap-1">
        <Label htmlFor="correction-team">Team</Label>
        <NativeSelect
          id="correction-team"
          value={team}
          onChange={(event) => setTeam(event.target.value as Team)}
        >
          {scores.map((score) => (
            <option key={score.team} value={score.team}>
              {score.name}
            </option>
          ))}
        </NativeSelect>
      </div>
      <div className="flex flex-col gap-1">
        <Label htmlFor="correction-amount">Punkte dazu (+) oder ab (−)</Label>
        <Input
          id="correction-amount"
          type="number"
          inputMode="numeric"
          required
          step={1}
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
        />
      </div>
      <Button type="submit" variant="secondary" disabled={Number(amount) === 0}>
        Korrigieren
      </Button>
    </form>
  )
}

function Overview({ match, roundRunning }: { match: MatchView; roundRunning: boolean }) {
  const teams = match.scores.length
  return (
    <table aria-label="Punkte je Runde" className="w-full text-left tabular-nums">
      <thead>
        <tr>
          <th scope="col">Runde</th>
          {match.scores.map((score) => (
            <th key={score.team} scope="col" className="text-right">
              {score.name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {match.rounds.map((round) => (
          <tr key={round.number}>
            <RoundHeader number={round.number} multiplier={round.multiplier} />
            {round.skipped ? (
              <td colSpan={teams} className="text-right text-muted-foreground">
                übersprungen
              </td>
            ) : (
              round.points.map((points) => (
                <td key={points.team} className="text-right">
                  {points.points}
                </td>
              ))
            )}
          </tr>
        ))}
        {roundRunning && match.round && (
          <tr>
            <RoundHeader number={match.round.number} multiplier={match.round.multiplier} />
            <td colSpan={teams} className="text-right text-muted-foreground">
              läuft
            </td>
          </tr>
        )}
      </tbody>
      <tfoot>
        <tr>
          <th scope="row">Stand</th>
          {match.scores.map((score) => (
            <td key={score.team} className="text-right font-semibold">
              {score.points}
            </td>
          ))}
        </tr>
      </tfoot>
    </table>
  )
}

function RoundHeader({ number, multiplier }: { number: number; multiplier: number }) {
  return (
    <th scope="row" className="font-normal">
      Runde {number} <HowOftenItCounts multiplier={multiplier} />
    </th>
  )
}

function Corrections({ match }: { match: MatchView }) {
  if (match.corrections.length === 0) {
    return null
  }
  return (
    <ul aria-label="Korrekturen" className="flex flex-col gap-1 text-sm">
      {match.corrections.map((correction, index) => (
        <li key={index}>
          Runde {correction.roundNumber}:{' '}
          {match.scores.find((score) => score.team === correction.team)?.name}{' '}
          {signedAmount(correction.amount)}
        </li>
      ))}
    </ul>
  )
}
