import type { MusicQuizAnswers, MusicQuizSettings, Team } from '@/generated/messages'

export const TEAM_NAMES: Record<Team, string> = { RED: 'Rot', BLUE: 'Blau' }

export const STAGE_SECONDS = [2, 5, 10, 20]
export const STAGE_POINTS = [40, 30, 20, 10]

export const DIFFICULTY_NAMES: Record<string, string> = {
  leicht: 'leicht',
  mittel: 'mittel',
  schwer: 'schwer',
}

export function answersText(answers: MusicQuizAnswers) {
  return answers === 'TITLE' ? 'nur Titel' : 'Titel oder Interpret'
}

export function whatCounts(answers: MusicQuizAnswers) {
  return answers === 'TITLE' ? 'Es zählt der Titel.' : 'Es zählt der Titel oder der Interpret.'
}

export function summary({ songs, pack, packName, difficulty, answers, sound }: MusicQuizSettings) {
  const count = songs === 1 ? '1 Lied' : `${songs} Lieder`
  const packs = pack === null ? 'alle Pakete' : packName
  const level = difficulty ?? 'gemischt'
  const where = sound === 'EVERY_DEVICE' ? 'Ton überall' : 'Ton am Hauptbildschirm'
  return `${count} · ${packs} · ${level} · ${answersText(answers)} · ${where}`
}

export function pointsText(points: Partial<Record<Team, number>>) {
  return `Rot ${points.RED ?? 0} · Blau ${points.BLUE ?? 0}`
}
