import type { GameLevel, RoundTypeView } from '@/generated/messages'

/** From easy to hard. */
export const GAME_LEVELS: GameLevel[] = ['BEGINNER', 'INTERMEDIATE', 'EXPERT']

export const LEVEL_LABELS: Record<GameLevel, string> = {
  BEGINNER: 'Anfänger',
  INTERMEDIATE: 'Mittel',
  EXPERT: 'Experte',
}

export type GameFilter = {
  search: string
  /** Without a level, games of all levels match. */
  level?: GameLevel
}

export const NO_FILTER: GameFilter = { search: '' }

// Without accents, so that "schatz" finds "Schätzduell".
function plain(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
}

/** Whether a game has the level and every searched word in its name or description. */
export function matchesFilter(
  { name, description, level }: Pick<RoundTypeView, 'name' | 'description' | 'level'>,
  filter: GameFilter,
): boolean {
  const text = plain(`${name} ${description}`)
  const words = plain(filter.search).split(/[\s,]+/)
  return (
    (filter.level === undefined || level === filter.level) &&
    words.every((word) => text.includes(word))
  )
}
