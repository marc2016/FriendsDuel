import type { TapRaceLane, TapRaceView } from '@/generated/messages'

export function lane(owner: string, taps: number, extra: Partial<TapRaceLane> = {}): TapRaceLane {
  return {
    owner,
    team: ['Anna', 'Ben', 'RED'].includes(owner) ? 'RED' : 'BLUE',
    taps,
    place: 1,
    finished: false,
    runner: owner,
    nextRunner: null,
    legEnds: [120],
    ...extra,
  }
}

export function soloView(extra: Partial<TapRaceView> = {}): TapRaceView {
  return {
    phase: 'running',
    mode: 'solo',
    heat: 1,
    heats: 3,
    countdown: null,
    distance: 120,
    legLength: 120,
    lanes: [
      lane('Anna', 85, { place: 2 }),
      lane('Ben', 90, { place: 1 }),
      lane('Carla', 60, { place: 4 }),
      lane('Dirk', 70, { place: 3 }),
    ],
    places: [],
    heatWinners: [],
    standings: [
      { owner: 'Anna', team: 'RED', points: 0 },
      { owner: 'Ben', team: 'RED', points: 0 },
      { owner: 'Carla', team: 'BLUE', points: 0 },
      { owner: 'Dirk', team: 'BLUE', points: 0 },
    ],
    winners: [],
    me: 'Anna',
    myTeam: 'RED',
    ...extra,
  }
}

export function relayView(extra: Partial<TapRaceView> = {}): TapRaceView {
  return soloView({
    mode: 'relay',
    legLength: 60,
    lanes: [
      lane('RED', 25, { runner: 'Anna', nextRunner: 'Ben', legEnds: [60, 120] }),
      lane('BLUE', 30, { runner: 'Carla', nextRunner: 'Dirk', legEnds: [60, 120] }),
    ],
    standings: [
      { owner: 'RED', team: 'RED', points: 0 },
      { owner: 'BLUE', team: 'BLUE', points: 0 },
    ],
    ...extra,
  })
}
