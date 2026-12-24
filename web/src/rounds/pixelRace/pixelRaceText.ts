import type { Extra, PixelRaceSettings, Team, TrackId } from '@/generated/messages'

export const TEAM_NAMES: Record<Team, string> = { RED: 'Rot', BLUE: 'Blau' }

export const TRACK_NAMES: Record<TrackId, string> = {
  WALDSEE: 'Waldsee',
  WUESTE: 'Wüste',
  SCHNEE: 'Schneepass',
}

export const EXTRAS: Record<Extra, { name: string; hint: string }> = {
  OEL: { name: 'Öl', hint: 'Fällt hinter dich.' },
  BANANE: { name: 'Banane', hint: 'Fällt hinter dich.' },
  TURBO: { name: 'Turbo', hint: 'Zwei Sekunden schneller.' },
  BLASE: { name: 'Blase', hint: 'Schützt vor einer Falle.' },
}

export function lapsText(laps: number) {
  return laps === 1 ? '1 Runde' : `${laps} Runden`
}

/** Not "Runde 2 von 3", which the platform says about the rounds of the evening. */
export function lapsLeftText(lap: number, laps: number) {
  return lap === laps ? 'Letzte Runde!' : `Noch ${laps - lap + 1} Runden`
}

export function pointsText(points: number) {
  return points === 1 ? '1 Punkt' : `${points} Punkte`
}

export function summary({ laps, track }: PixelRaceSettings) {
  return `${lapsText(laps)} · ${track ? TRACK_NAMES[track] : 'zufällige Strecke'}`
}

/** "Carla führt vor Anna und Finn", with as many names as there are. */
export function leadersText([first, ...others]: string[]) {
  if (!first) {
    return ''
  }
  return others.length === 0 ? `${first} führt` : `${first} führt vor ${others.join(' und ')}`
}
