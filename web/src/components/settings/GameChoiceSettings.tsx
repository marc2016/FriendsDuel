import { useEffect, useRef } from 'react'
import type { GameChoice, RoomView } from '@/generated/messages'
import {
  CHOOSER_EXPLANATIONS,
  CHOOSER_LABELS,
  hasSeveralVotes,
  METHOD_EXPLANATIONS,
  METHOD_LABELS,
} from '@/rounds/gameChoice'
import { Choice } from './Choice'
import { DelayedNumberSetting } from './DelayedNumberSetting'
import { SelectSetting } from './fields'

const SECONDS = [30, 60, 90, 120, 180]

type GameChoiceSettingsProps = {
  room: RoomView
  editable: boolean
  onSetGameChoice: (choice: GameChoice) => void
}

/** Who chooses the games of the evening, and how the players vote for them. */
export function GameChoiceSettings({ room, editable, onSetGameChoice }: GameChoiceSettingsProps) {
  const { choice } = room
  // Two changes in quick succession build on each other, before the room has sent back the first.
  const latest = useRef(choice)
  useEffect(() => {
    latest.current = choice
  }, [choice])
  const change = (changed: Partial<GameChoice>) => {
    latest.current = { ...latest.current, ...changed }
    onSetGameChoice(latest.current)
  }
  return (
    <>
      <Choice
        legend="Spielauswahl"
        name="game-chooser"
        value={choice.chooser}
        labels={CHOOSER_LABELS}
        explanations={CHOOSER_EXPLANATIONS}
        disabled={!editable}
        columns
        onChange={(chooser) => change({ chooser })}
      />
      {choice.chooser === 'PLAYERS' && (
        <div className="grid gap-4 md:grid-cols-2">
          <Choice
            legend="Abstimmung"
            name="vote-method"
            value={choice.method}
            labels={METHOD_LABELS}
            explanations={METHOD_EXPLANATIONS}
            disabled={!editable}
            onChange={(method) => change({ method })}
          />
          {editable && (
            <section
              aria-label="Regeln der Abstimmung"
              className="mt-3 flex flex-col gap-3 rounded-lg border bg-card p-3 text-card-foreground"
            >
              {choice.method !== 'WISH' && (
                <DelayedNumberSetting
                  key={`games-${choice.games}`}
                  id="vote-games"
                  label="Zahl der Spiele"
                  hint="So viele Spiele kommen höchstens dazu."
                  min={1}
                  max={10}
                  value={choice.games}
                  onSave={(games) => change({ games })}
                />
              )}
              {hasSeveralVotes(choice.method) && (
                <DelayedNumberSetting
                  key={`votes-${choice.votes}`}
                  id="vote-votes"
                  label={choice.method === 'LOTTERY' ? 'Lose pro Person' : 'Stimmen pro Person'}
                  min={2}
                  max={5}
                  value={choice.votes}
                  onSave={(votes) => change({ votes })}
                />
              )}
              <SelectSetting
                id="vote-seconds"
                label="Zeit zum Abstimmen"
                hint="Sind alle vorher fertig, geht es sofort weiter."
                value={choice.seconds}
                onChange={(seconds) => change({ seconds: Number(seconds) })}
              >
                {SECONDS.map((seconds) => (
                  <option key={seconds} value={seconds}>
                    {seconds} Sekunden
                  </option>
                ))}
              </SelectSetting>
            </section>
          )}
        </div>
      )}
    </>
  )
}
