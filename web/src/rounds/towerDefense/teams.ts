import type { Team, TowerDefenseView } from '@/generated/messages'

export const TEAM_NAMES: Record<Team, string> = { RED: 'Rot', BLUE: 'Blau' }

export function coloursOf(view: TowerDefenseView) {
  return Object.fromEntries(view.players.map((player) => [player.nickname, player.colour]))
}

export function resultText(view: TowerDefenseView) {
  const red = view.breakthroughs.RED ?? 0
  const blue = view.breakthroughs.BLUE ?? 0
  if (view.winners.length !== 1) {
    return `Unentschieden ${red} : ${blue}`
  }
  return view.winners[0] === 'RED'
    ? `Rot gewinnt ${red} : ${blue}`
    : `Blau gewinnt ${blue} : ${red}`
}
