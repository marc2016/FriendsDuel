import type { StackingTowerTower, StackingTowerView } from '@/generated/messages'

export const RULES: StackingTowerView['rules'] = {
  field: 100,
  baseSpeed: 30,
  speedPerBrick: 4,
  topSpeed: 90,
  thinkingMillis: 8000,
  basePosition: 30,
  baseWidth: 40,
}

export function towerOf(
  team: 'RED' | 'BLUE',
  extra: Partial<StackingTowerTower> = {},
): StackingTowerTower {
  return {
    team,
    bricks: [],
    height: 0,
    perfect: 0,
    atTurn: team === 'RED' ? 'Anna' : 'Carla',
    nextUp: team === 'RED' ? 'Ben' : 'Dirk',
    swing: {
      number: 1,
      player: team === 'RED' ? 'Anna' : 'Carla',
      width: 40,
      startMillis: 0,
      height: 0,
    },
    ...extra,
  }
}

export function towerView(extra: Partial<StackingTowerView> = {}): StackingTowerView {
  return {
    phase: 'building',
    towers: [towerOf('RED'), towerOf('BLUE')],
    buildEndMillis: 60_000,
    rules: RULES,
    winners: [],
    points: [],
    me: 'Anna',
    myTeam: 'RED',
    ...extra,
  }
}
