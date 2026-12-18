import type { WhoAmIReveal } from '@/generated/messages'

export function roundPointsText({ teamPoints }: WhoAmIReveal) {
  return `Punkte der Runde: Rot ${teamPoints.RED ?? 0} · Blau ${teamPoints.BLUE ?? 0}`
}
