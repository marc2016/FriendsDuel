import { useEffect, useRef } from 'react'
import type { RatingSettings } from '@/generated/messages'
import { DelayedNumberSetting } from './DelayedNumberSetting'
import { SwitchSetting } from './fields'

const MIN_SECONDS = 5
const MAX_SECONDS = 30

export type RatingControls = {
  onSetRatingSettings: (ratings: RatingSettings) => void
}

type RatingSettingProps = RatingControls & { ratings: RatingSettings }

/** Whether the players rate every game after it, and how long the pop-up asks them. */
export function RatingSetting({ ratings, onSetRatingSettings }: RatingSettingProps) {
  // Two changes in quick succession build on each other, before the room has sent back the first.
  const latest = useRef(ratings)
  useEffect(() => {
    latest.current = ratings
  }, [ratings])
  const change = (changed: Partial<RatingSettings>) => {
    latest.current = { ...latest.current, ...changed }
    onSetRatingSettings(latest.current)
  }
  return (
    <section aria-label="Spielbewertung" className="panel flex flex-col gap-3 p-4">
      <SwitchSetting
        id="ratings-asked"
        label="Spiele bewerten"
        hint="Nach jedem Spiel fragt ein Pop-up alle Mitspieler nach 1 bis 5 Sternen."
        checked={ratings.asked}
        onChange={(asked) => change({ asked })}
      />
      {ratings.asked && (
        <DelayedNumberSetting
          key={ratings.seconds}
          id="ratings-seconds"
          label="Anzeigedauer in Sekunden"
          hint="Haben alle vorher bewertet, geht es sofort weiter."
          min={MIN_SECONDS}
          max={MAX_SECONDS}
          value={ratings.seconds}
          onSave={(seconds) => change({ seconds })}
        />
      )}
    </section>
  )
}
