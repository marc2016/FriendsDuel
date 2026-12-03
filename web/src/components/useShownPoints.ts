import { useCountUp } from '@/components/useCountUp'
import { usePreviousPointsOf } from '@/connection/previousScores'
import { useShowMomentKeptAcrossViews } from '@/connection/showMoments'
import type { Team } from '@/generated/messages'

export function useShownPoints(team: Team, points: number) {
  const change = useShowMomentKeptAcrossViews(
    (moment) => moment.type === 'scoreChanged' && moment.team === team,
  )
  const shownPoints = useCountUp(points, change?.id, usePreviousPointsOf(team))
  return { shownPoints, changeId: change?.id }
}
