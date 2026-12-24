import type { AlienAlarmSettings, AlienKind, Team } from '@/generated/messages'

export const TEAM_NAMES: Record<Team, string> = { RED: 'Rot', BLUE: 'Blau' }

/** What an attacker can send, with the prices of AlienKind.java. */
export const SENDABLE: { kind: AlienKind; name: string; price: number; hint: string }[] = [
  { kind: 'KRABBLER', name: 'Krabbler', price: 5, hint: 'schnell' },
  { kind: 'GLIBBER', name: 'Glibber', price: 10, hint: 'teilt sich' },
  { kind: 'FLITZER', name: 'Flitzer', price: 12, hint: 'im Zickzack' },
  { kind: 'BROCKEN', name: 'Brocken', price: 25, hint: 'zäh' },
]

export const MOST_ENERGY = 40

export function otherTeam(team: Team): Team {
  return team === 'RED' ? 'BLUE' : 'RED'
}

export function summary({ seconds, points }: AlienAlarmSettings) {
  return `${seconds} s je Hälfte · ${points === 1 ? '1 Punkt' : `${points} Punkte`} je Hälfte`
}
