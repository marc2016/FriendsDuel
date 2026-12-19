import type { HotPotatoView } from '@/generated/messages'

export function potatoView(extra: Partial<HotPotatoView> = {}): HotPotatoView {
  return {
    phase: 'holding',
    pass: 2,
    passes: 3,
    players: [
      { nickname: 'Anna', team: 'RED', removed: false },
      { nickname: 'Ben', team: 'RED', removed: false },
      { nickname: 'Carla', team: 'BLUE', removed: false },
      { nickname: 'Dirk', team: 'BLUE', removed: false },
    ],
    holder: 'Ben',
    taps: 5,
    tapsNeeded: 8,
    redPops: 0,
    bluePops: 1,
    lastPop: null,
    points: 20,
    me: 'Ben',
    ...extra,
  }
}

export function twelvePlayers(): HotPotatoView['players'] {
  return Array.from({ length: 12 }, (_, index) => ({
    nickname: `Spieler ${index + 1}`,
    team: index < 6 ? ('RED' as const) : ('BLUE' as const),
    removed: false,
  }))
}
