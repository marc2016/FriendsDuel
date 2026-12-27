import {
  NumberSetting,
  SelectSetting,
  SettingsGroups,
  SwitchSetting,
  type SettingsGroup,
} from '@/components/settings/fields'
import type { QuizCakeChoices, QuizCakeSettings, QuizCakeTopicChoice } from '@/generated/messages'
import type { SettingsFieldsProps } from '@/rounds/roundTypes'

// An even number, so that both teams are at turn equally often.
const QUESTION_COUNTS = [4, 6, 8, 10, 12, 14, 16, 18, 20]
const FEWEST_TOPICS = 3
const MOST_TOPICS = 6

export function QuizCakeSettingsFields({
  settings,
  onChange,
  idPrefix,
  choices,
}: SettingsFieldsProps) {
  const current = settings as QuizCakeSettings
  const offered = (choices as QuizCakeChoices).topics.filter(({ questions }) => questions > 0)
  const change = (part: Partial<QuizCakeSettings>) => onChange({ ...current, ...part })
  return (
    <SettingsGroups>
      <SelectSetting
        id={`${idPrefix}-questions`}
        label="Zahl der Fragen"
        value={String(current.questions)}
        onChange={(value) => change({ questions: Number(value) })}
      >
        {QUESTION_COUNTS.map((count) => (
          <option key={count} value={count}>
            {count}
          </option>
        ))}
      </SelectSetting>
      <SwitchSetting
        id={`${idPrefix}-players-choose`}
        group="Inhalt"
        label="Spieler stimmen über die Themen ab"
        hint="Sonst legst du drei bis sechs Themen fest."
        checked={current.playersChoose}
        onChange={(playersChoose) =>
          change({
            playersChoose,
            topics: playersChoose ? [] : offered.slice(0, MOST_TOPICS).map(({ id }) => id),
          })
        }
      />
      <TopicBoxes
        group="Inhalt"
        offered={offered}
        chosen={current.topics}
        playersChoose={current.playersChoose}
        onChange={(topics) => change({ topics })}
      />
      <SelectSetting
        id={`${idPrefix}-difficulty`}
        label="Schwierigkeit"
        value={current.difficulty ?? ''}
        onChange={(value) => change({ difficulty: value || null })}
      >
        <option value="">Gemischt</option>
        <option value="leicht">Leicht</option>
        <option value="mittel">Mittel</option>
        <option value="schwer">Schwer</option>
      </SelectSetting>
      <NumberSetting
        id={`${idPrefix}-seconds-to-answer`}
        label="Sekunden zum Antworten"
        min={10}
        max={90}
        value={current.secondsToAnswer}
        onChange={(secondsToAnswer) => change({ secondsToAnswer })}
      />
      <NumberSetting
        id={`${idPrefix}-points`}
        label="Punkte je Frage"
        hint="Das andere Team bekommt für die richtige Antwort die Hälfte, eine volle Torte bringt das Doppelte dazu."
        min={1}
        max={100}
        value={current.points}
        onChange={(points) => change({ points })}
      />
    </SettingsGroups>
  )
}

type TopicBoxesProps = {
  group: SettingsGroup
  offered: QuizCakeTopicChoice[]
  chosen: string[]
  playersChoose: boolean
  onChange: (topics: string[]) => void
}

/** For a vote no chosen topic means all of them, so every box is ticked then. */
function TopicBoxes({ offered, chosen, playersChoose, onChange }: TopicBoxesProps) {
  const all = offered.map(({ id }) => id)
  const ticked = playersChoose && chosen.length === 0 ? all : chosen
  const toggle = (topic: string) => {
    const next = all.filter((id) => (id === topic ? !ticked.includes(id) : ticked.includes(id)))
    onChange(playersChoose && next.length === all.length ? [] : next)
  }
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="text-sm font-medium">
        {playersChoose ? 'Themen zur Wahl' : `Themen der Torte (${ticked.length} von 6)`}
      </legend>
      <div className="grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2">
        {offered.map(({ id, name, questions }) => {
          const on = ticked.includes(id)
          return (
            <label key={id} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="size-5 shrink-0 accent-gold"
                checked={on}
                disabled={
                  on
                    ? ticked.length <= FEWEST_TOPICS
                    : !playersChoose && ticked.length >= MOST_TOPICS
                }
                onChange={() => toggle(id)}
              />
              <span>
                {name} <span className="text-muted-foreground">({questions})</span>
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
