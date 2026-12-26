import type { TeamView } from '@/generated/messages'
import type { BreakView } from '@/looks/studioBreak/BreakPicture'
import { SOFA, seatsOf } from '@/looks/studioRoom/studioRoom'

export const HOST_WALK_SECONDS = 0.8
// Between the own seat and the next one, so that the host looks at the guest from the side.
const BESIDE_THE_GUEST = 14

/** Where the host stands to greet a guest, in studio pixels, or undefined without such a guest. */
export function hostBeside(teams: TeamView[], nickname: string): number | undefined {
  for (const team of teams) {
    const place = team.players.findIndex((player) => player.nickname === nickname)
    if (place >= 0) {
      const sofa = team.id === 'RED' ? SOFA.red : SOFA.blue
      return seatsOf(team.players.length, sofa.left, sofa.width)[place] + BESIDE_THE_GUEST
    }
  }
  return undefined
}

/**
 * Where the host is on the way from one guest to the next, started at `startedAt` seconds and
 * `lasting` as many.
 */
export function hostOnTheWay(
  from: number,
  to: number,
  startedAt: number,
  now: number,
  lasting = HOST_WALK_SECONDS,
) {
  const share = Math.min(1, Math.max(0, (now - startedAt) / lasting))
  return { x: Math.round(from + (to - from) * share), walking: share < 1 && from !== to }
}

/** On which side of the host the speech bubble has more room, and where it begins, in percent. */
export function bubbleBeside(
  host: number,
  view: BreakView,
  /** The part of the picture that a close-up shows; without one, all of it. */
  { left, zoom }: { left: number; zoom: number } = { left: 0, zoom: 1 },
): { left: string } | { right: string } {
  const share = ((host - view.shots.talk.x) / view.width - left) * zoom * 100
  const gap = 4.5
  return share < 50 ? { left: `${share + gap}%` } : { right: `${100 - share + gap}%` }
}
