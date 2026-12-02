import { useEffect, useRef, useState } from 'react'
import { StageLights } from '@/components/StageLights'
import { WinnerSpotlight } from '@/components/WinnerSpotlight'
import { usePointsBefore } from '@/connection/entrances'
import { useLastShowMoment } from '@/connection/showMoments'
import type { Team, TeamScoreView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'

const COUNT_UP_MILLIS = 800
const WAIT_FOR_CHANGE_MILLIS = 500

const DIGIT_GLOW: Record<Team, string> = {
  RED: '[text-shadow:0_0_10px_var(--team-red)]',
  BLUE: '[text-shadow:0_0_10px_var(--team-blue)]',
}

type ScoreboardProps = {
  scores: TeamScoreView[]
  large?: boolean
  winner?: Team | null
}

export function Scoreboard({ scores, large = false, winner }: ScoreboardProps) {
  return (
    <section aria-label="Punktestand" className={cn('grid grid-cols-2 gap-3', large && 'lg:gap-8')}>
      {scores.map((score) => (
        <TeamScore key={score.team} score={score} large={large} winning={score.team === winner} />
      ))}
    </section>
  )
}

type TeamScoreProps = { score: TeamScoreView; large: boolean; winning: boolean }

function TeamScore({ score, large, winning }: TeamScoreProps) {
  const change = useLastShowMoment(
    (moment) => moment.type === 'scoreChanged' && moment.team === score.team,
  )
  const countedPoints = useCountUp(score.points, change?.id, usePointsBefore(score.team))
  const shownPoints = animationsAreOff() ? score.points : countedPoints
  const tile = (
    <div
      data-testid="team-score"
      className={cn(
        'relative flex items-baseline justify-between rounded-lg px-4 pt-3 pb-2',
        large && 'lg:px-8 lg:pt-6 lg:pb-4',
      )}
    >
      <span
        aria-hidden="true"
        data-testid="light-board"
        className={cn(
          'light-board border border-t-4',
          large && 'lg:border-t-8',
          TEAM_COLOURS[score.team].panel,
        )}
      />
      <span
        className={cn(
          'relative flex items-center gap-2 font-display text-lg tracking-wide uppercase',
          large && 'lg:gap-4 lg:text-5xl',
          TEAM_COLOURS[score.team].name,
        )}
      >
        {winning && <Trophy />}
        {score.name}
      </span>
      <span
        key={change?.id ?? 'unchanged'}
        aria-hidden="true"
        className={cn(
          'relative font-display text-4xl tabular-nums',
          DIGIT_GLOW[score.team],
          large && 'lg:text-8xl',
          change && 'motion-safe:animate-pop',
        )}
      >
        {shownPoints}
      </span>
    </div>
  )
  return (
    <div role="group" aria-label={`${score.name} ${score.points}`} className="relative">
      {winning ? (
        <>
          <WinnerSpotlight />
          <StageLights>{tile}</StageLights>
        </>
      ) : (
        tile
      )}
    </div>
  )
}

function Trophy() {
  return (
    <svg role="img" aria-label="Pokal" viewBox="0 0 24 24" className="size-[1.2em] fill-gold">
      <path d="M6 2h12v2h4v3a5 5 0 0 1-4.6 5A6 6 0 0 1 13 16v3h4v3H7v-3h4v-3a6 6 0 0 1-4.4-4A5 5 0 0 1 2 7V4h4zm0 4H4v1a3 3 0 0 0 2 2.8zm12 0v3.8A3 3 0 0 0 20 7V6z" />
    </svg>
  )
}

// The view with the new points arrives just before their change is reported and the count starts.
// A view whose change is never reported, as after reconnecting, shows its points a moment later.
function useCountUp(points: number, changeId: number | undefined, pointsBefore = points) {
  const [shownPoints, setShownPoints] = useState(pointsBefore)
  const lastShown = useRef(pointsBefore)
  const countedChangeId = useRef<number>(undefined)

  useEffect(() => {
    const show = (shown: number) => {
      lastShown.current = shown
      setShownPoints(shown)
    }
    if (changeId === countedChangeId.current) {
      const jump = setTimeout(() => show(points), WAIT_FOR_CHANGE_MILLIS)
      return () => clearTimeout(jump)
    }
    countedChangeId.current = changeId
    const from = lastShown.current
    let start: number | undefined
    let frame = requestAnimationFrame(function step(now) {
      start ??= now
      const progress = Math.min((now - start) / COUNT_UP_MILLIS, 1)
      show(Math.round(from + (points - from) * progress))
      if (progress < 1) {
        frame = requestAnimationFrame(step)
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [changeId, points])

  return shownPoints
}

function animationsAreOff() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
