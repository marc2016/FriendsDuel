import type { AlarmPicture, AlienAlarmView, SeenAlien, SeenDefender } from '@/generated/messages'

export function defender(nickname: string, changes: Partial<SeenDefender> = {}): SeenDefender {
  return {
    nickname,
    x: 292,
    y: 204,
    angle: 0,
    shoots: false,
    heat: 0,
    hot: false,
    jammed: false,
    ...changes,
  }
}

export function alien(id: number, changes: Partial<SeenAlien> = {}): SeenAlien {
  return { id, kind: 'KRABBLER', colour: 0, x: 400, y: 196, health: 100, hidden: false, ...changes }
}

export function alarmPicture(changes: Partial<AlarmPicture> = {}): AlarmPicture {
  return {
    time: 0,
    left: 100,
    aliens: [],
    gates: [],
    defenders: [defender('Anna')],
    attackers: [
      { nickname: 'Carla', colour: 0, energy: 15, turbo: false },
      { nickname: 'Dennis', colour: 1, energy: 8, turbo: false },
    ],
    bursts: [],
    ...changes,
  }
}

/** Anna of the red team defends, Carla and Dennis of the blue team attack. */
export function alienAlarmView(changes: Partial<AlienAlarmView> = {}): AlienAlarmView {
  return {
    phase: 'playing',
    half: 1,
    defenders: 'RED',
    me: null,
    sides: [
      { nickname: 'Carla', colour: 0, section: { from: 0, to: 840 } },
      { nickname: 'Dennis', colour: 1, section: { from: 840, to: 1680 } },
    ],
    picture: alarmPicture(),
    results: [],
    ...changes,
  }
}
