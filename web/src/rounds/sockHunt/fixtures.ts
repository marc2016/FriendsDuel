import type { SeenHunter, Sock, SockHuntView } from '@/generated/messages'

/** Flies from left to right in 5 seconds without going up and down. */
export function sock(id: number, changes: Partial<Sock> = {}): Sock {
  return {
    id,
    colour: 'RED',
    dotted: false,
    distance: 'MIDDLE',
    start: 0,
    millis: 5000,
    leftwards: false,
    y: 120,
    swing: 0,
    waves: 1,
    ...changes,
  }
}

export function hunter(nickname: string, changes: Partial<SeenHunter> = {}): SeenHunter {
  return {
    nickname,
    team: 'RED',
    colour: 0,
    x: 240,
    y: 180,
    points: 0,
    socks: 0,
    pairs: 0,
    ...changes,
  }
}

/** Anna of the red team hunts against Carla of the blue team. */
export function sockHuntView(changes: Partial<SockHuntView> = {}): SockHuntView {
  return {
    phase: 'playing',
    me: null,
    pegs: 5,
    readyAt: 0,
    socks: [sock(0)],
    caught: [],
    hunters: [hunter('Anna'), hunter('Carla', { team: 'BLUE', colour: 1 })],
    catAwakeUntil: 0,
    roundPoints: null,
    ...changes,
  }
}
