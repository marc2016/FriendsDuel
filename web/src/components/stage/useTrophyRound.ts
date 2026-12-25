import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { useShowMomentKeptAcrossViews } from '@/connection/showMoments'
import { HANDOVER_MILLIS, HOLD_MILLIS, trophyRound } from '@/looks/trophy/handover'
import { prefersStillness } from '@/looks/studioRoom/stillness'

export type TrophyPlace = 'host' | number

/**
 * Who has the trophy: first the host, then one winner after the other, until it stays with the last
 * one. Whoever opens the page later finds it there; without animations the player in the middle has
 * it from the start.
 */
export function useTrophyRound(players: number): TrophyPlace {
  const finishId = useShowMomentKeptAcrossViews(({ type }) => type === 'eveningFinished')?.id
  const [passed, setPassed] = useState({ finishId, step: 0 })
  const step = passed.finishId === finishId ? passed.step : 0
  const still = prefersStillness()
  const goesRound = finishId !== undefined && !still && step < players

  useEffect(() => {
    if (!goesRound) return
    const next = setTimeout(
      () => setPassed({ finishId, step: step + 1 }),
      step === 0 ? HANDOVER_MILLIS : HOLD_MILLIS,
    )
    return () => clearTimeout(next)
  }, [goesRound, finishId, step])

  if (players === 0) return 'host'
  const round = trophyRound(players)
  if (still) return round[0]
  if (finishId === undefined) return round[players - 1]
  return step === 0 ? 'host' : round[Math.min(step, players) - 1]
}

const FLIGHT_MILLIS = 450
const FLIGHT_STEPS = 9
const FLIGHT_RISE = 0.4

/** Lets the trophy fly in a bow from where it was to whoever has it now. */
export function useTrophyFlight(ceremony: RefObject<HTMLElement | null>, place?: TrophyPlace) {
  const last = useRef<DOMRect>(undefined)
  useLayoutEffect(() => {
    // The host does not show on a phone; there the wall holds the trophy first.
    const trophy = [...ceremony.current!.querySelectorAll<SVGGElement>('[data-trophy]')].find(
      (each) => each.getClientRects().length > 0 && each.getBoundingClientRect().width > 0,
    )
    const from = last.current
    const to = trophy?.getBoundingClientRect()
    last.current = to
    const matrix = trophy?.getScreenCTM()
    if (!trophy || !from || !to || !matrix || place === 'host' || prefersStillness()) return
    const x = (from.x + from.width / 2 - to.x - to.width / 2) / matrix.a
    const y = (from.y + from.height / 2 - to.y - to.height / 2) / matrix.d
    const rise = (to.height / matrix.d) * FLIGHT_RISE
    trophy.animate(
      Array.from({ length: FLIGHT_STEPS + 1 }, (_, step) => {
        const left = 1 - step / FLIGHT_STEPS
        const bow = 4 * left * (1 - left) * rise
        return {
          transform: `translate(${Math.round(x * left)}px, ${Math.round(y * left - bow)}px)`,
        }
      }),
      { duration: FLIGHT_MILLIS, easing: 'linear' },
    )
  }, [ceremony, place])
}
