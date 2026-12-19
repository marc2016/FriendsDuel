import type { StackingTowerSettings, StackingTowerTower, Team } from '@/generated/messages'

export const TEAM_NAMES: Record<Team, string> = { RED: 'Rot', BLUE: 'Blau' }

export function summary({ seconds, points, perfectBonus }: StackingTowerSettings) {
  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')} Min`
  const bonus = perfectBonus === 0 ? 'ohne Bonus' : `Bonus ${perfectBonus}`
  return `${time} · ${points === 1 ? '1 Punkt' : `${points} Punkte`} · ${bonus}`
}

export function heightLine(tower: StackingTowerTower) {
  return tower.height === 1 ? '1 Stein' : `${tower.height} Steine`
}

/** What a player who is not at turn reads on the phone. */
export function waitingLine(tower: StackingTowerTower, me: string | null) {
  if (!tower.atTurn) {
    return 'Dein Team bekommt keinen Stein mehr.'
  }
  return tower.nextUp === me && tower.nextUp !== tower.atTurn
    ? `${tower.atTurn} ist dran – danach du`
    : `${tower.atTurn} ist dran`
}

export const EXPLANATION =
  'Ein Stein pendelt über dem Turm, ein Tipp lässt ihn fallen. Was übersteht, wird abgeschnitten.'

export const LOOK_AT_PHONE = 'Beim Tippen aufs Handy schauen'

export function winnersLine(winners: Team[]) {
  if (winners.length === 2) {
    return 'Gleich hoch: beide Teams gewinnen'
  }
  return winners.length === 1 ? `Team ${TEAM_NAMES[winners[0]]} gewinnt` : 'Kein Team gewinnt'
}
