import type { ColourSequenceSettings, Pad, Team } from '@/generated/messages'

export const TEAM_NAMES: Record<Team, string> = { RED: 'Rot', BLUE: 'Blau' }

export const PADS: Pad[] = ['RED', 'BLUE', 'GREEN', 'YELLOW']

export const PAD_NAMES: Record<Pad, string> = {
  RED: 'Rot',
  BLUE: 'Blau',
  GREEN: 'Grün',
  YELLOW: 'Gelb',
}

export const PAD_SYMBOLS: Record<Pad, string> = {
  RED: 'Dreieck',
  BLUE: 'Quadrat',
  GREEN: 'Plus',
  YELLOW: 'Raute',
}

export function summary({ startLength, maxLength, points, showOnPhones }: ColourSequenceSettings) {
  const base = `${startLength} bis ${maxLength} Farben · ${points === 1 ? '1 Punkt' : `${points} Punkte`}`
  return showOnPhones ? base : `${base} · nur am Fernseher`
}

export function watchLine(step: number, length: number) {
  return step === 0 ? 'Gut zusehen …' : `Gut zusehen … Farbe ${step} von ${length}`
}

export function lengthLine(length: number) {
  return `${length} Farben`
}

export function winnersLine(winners: Team[]) {
  if (winners.length === 2) {
    return 'Gleichstand'
  }
  return winners.length === 1 ? `Team ${TEAM_NAMES[winners[0]]} gewinnt` : 'Kein Team gewinnt'
}

export const RULE =
  'Alle tippen die Folge nach. Wer sich vertippt oder zu langsam ist, ist raus. Das Team des letzten Spielers gewinnt.'
