import type { AlienAlarmSettings, AlienKind, AlienPower, Team } from '@/generated/messages'

export const TEAM_NAMES: Record<Team, string> = { RED: 'Rot', BLUE: 'Blau' }

/** What an attacker can send, with the prices of AlienKind.java. */
export const SENDABLE: { kind: AlienKind; name: string; price: number; hint: string }[] = [
  { kind: 'KRABBLER', name: 'Krabbler', price: 5, hint: 'klein und schnell' },
  { kind: 'GLIBBER', name: 'Glibber', price: 10, hint: 'teilt sich beim Platzen' },
  { kind: 'FLITZER', name: 'Flitzer', price: 12, hint: 'fliegt im Zickzack' },
  { kind: 'BROCKEN', name: 'Brocken', price: 25, hint: 'langsam und zäh' },
  { kind: 'GEIST', name: 'Geist', price: 14, hint: 'fast unsichtbar' },
  { kind: 'KOENIGIN', name: 'Königin', price: 35, hint: 'legt Krabbler' },
]

/** What works at once, with the prices of AlienPower.java. */
export const POWERS: { power: AlienPower; name: string; price: number; hint: string }[] = [
  { power: 'TURBO', name: 'Turbo', price: 10, hint: 'deine Aliens rennen' },
  { power: 'STOERUNG', name: 'Störung', price: 18, hint: 'ein Laser fällt aus' },
]

export const MOST_CRYSTALS = 40

export function otherTeam(team: Team): Team {
  return team === 'RED' ? 'BLUE' : 'RED'
}

export function summary({ seconds, points }: AlienAlarmSettings) {
  return `${seconds} s je Hälfte · ${points === 1 ? '1 Punkt' : `${points} Punkte`} je Hälfte`
}
