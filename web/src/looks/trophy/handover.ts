import type { EveningFinished } from '@/generated/messages'
import { prefersStillness } from '@/looks/studioRoom/stillness'

/** So long the host holds the trophy before the winners get it. */
export const HANDOVER_MILLIS = 3_000
/** So long every winner lifts it before it goes on to the next one. */
export const HOLD_MILLIS = 2_000

/** When confetti and applause start: the moment the winners lift the trophy, at once after a tie. */
export function celebrationDelay({ winner }: EveningFinished) {
  return winner && !prefersStillness() ? HANDOVER_MILLIS : 0
}

/**
 * The places of a team in the order in which the trophy goes round: it starts in the middle, walks
 * to the right end and then from the middle to the left end, so that everyone lifts it once.
 */
export function trophyRound(players: number): number[] {
  const middle = Math.floor((players - 1) / 2)
  return Array.from({ length: players }, (_, step) =>
    middle + step < players ? middle + step : players - 1 - step,
  )
}
