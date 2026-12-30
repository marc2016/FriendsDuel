import { useCallback } from 'react'
import type { AlienAlarmView } from '@/generated/messages'
import type { SpectatorViewProps } from '@/rounds/roundTypes'
import { AlarmField } from './AlarmField'
import { TEAM_NAMES, otherTeam } from './alienAlarmText'
import { StationResults } from './StationResults'
import { useWatched } from '@/rounds/moving/useWatched'
import { useAlarmWatch } from './useAlarmWatch'

/** The TV shows the whole field; nothing on it is secret. */
export function AlienAlarmSpectatorView({ content }: SpectatorViewProps) {
  const view = content as AlienAlarmView
  const watch = useAlarmWatch(view)
  const left = useWatched(useCallback(() => watch.left(), [watch]))
  const defenders = TEAM_NAMES[view.defenders]
  const over = view.phase === 'result' || view.phase === 'over'

  return (
    <div className="flex h-full w-full flex-col gap-[1cqmin] p-[1.5cqmin]">
      <h2
        data-stage-text
        aria-live={view.phase === 'playing' ? 'off' : 'polite'}
        className="text-center font-display text-round-answer text-gold"
      >
        {view.phase === 'ready' &&
          `${defenders} verteidigt · ${TEAM_NAMES[otherTeam(view.defenders)]} schickt Aliens`}
        {view.phase === 'playing' && `${defenders} hält die Station · ${left} % Energie`}
        {over && (left > 0 ? `Die Station steht noch: ${left} %` : 'Die Station ist gefallen!')}
      </h2>
      <AlarmField
        watch={watch}
        label="Die Raumstation auf dem Mond"
        className="min-h-0 w-full flex-1"
      />
      {over && <StationResults results={view.results} large />}
    </div>
  )
}
