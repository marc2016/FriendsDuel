import { usePlayingShowMoment } from '@/connection/showMoments'
import type { SurveyBoardPotWon } from '@/generated/messages'
import { TEAM_NAMES } from '@/rounds/surveyBoard/teamNames'
import { isSurveyBoardEffect } from '@/rounds/surveyBoard/useLatestEffect'

const SHOWN_MILLIS = 3000

export function PotWon() {
  const playing = usePlayingShowMoment(isSurveyBoardEffect('potWon'), SHOWN_MILLIS)
  if (playing?.moment.type !== 'roundEffect') {
    return null
  }
  const { team, pot } = playing.moment.effect as SurveyBoardPotWon
  return (
    <p
      key={playing.id}
      className="rounded-lg bg-gold px-[0.75em] py-[0.25em] text-center font-display text-ink uppercase motion-safe:animate-pop"
    >
      Team {TEAM_NAMES[team]} gewinnt den Topf mit {pot} Punkten
    </p>
  )
}
