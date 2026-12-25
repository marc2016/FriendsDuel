import type { CatalogGame, GameLevel, SoloPlay } from '@/generated/messages'

/** A game of the library as the server describes it. */
export function catalogGame(
  id: string,
  name: string,
  soloPlay: SoloPlay,
  level: GameLevel = 'BEGINNER',
): CatalogGame {
  return {
    soloPlay,
    roundType: {
      id,
      name,
      description: `Worum es bei ${name} geht.`,
      steps: ['Erst das eine.', 'Dann das andere.'],
      lineup: 'EVERYONE',
      level,
      minutes: 5,
      defaultSettings: {},
      settingsChoices: null,
      offered: true,
      notOfferedReason: null,
      botsCanPlay: soloPlay === 'AGAINST_BOTS',
      thinkingBotsCanPlay: soloPlay === 'AGAINST_BOTS',
    },
  }
}
