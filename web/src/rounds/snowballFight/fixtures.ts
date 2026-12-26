import type { SeenThrower, Snowball, SnowballEnded, SnowballFightView } from '@/generated/messages'

/** Stands on the left side, 5 metres from the edge, in the middle of the field. */
export function thrower(nickname: string, changes: Partial<SeenThrower> = {}): SeenThrower {
  return {
    nickname,
    team: 'RED',
    walk: { x: 5, z: 5.5, speedX: 0, speedZ: 0, since: 0, leftSide: true },
    balls: ['SIZE_2', 'SIZE_2', 'SIZE_2'],
    duckedAt: null,
    frozenUntil: 0,
    points: 0,
    hits: 0,
    ...changes,
  }
}

/** Flies from the left to the right, 10 metres per second along the field. */
export function snowball(id: number, changes: Partial<Snowball> = {}): Snowball {
  return {
    id,
    nickname: 'Anna',
    team: 'RED',
    kind: 'SIZE_2',
    thrownAt: 1000,
    x: 5,
    z: 5.5,
    height: 1.6,
    speedX: 10,
    speedZ: 0,
    speedUp: 5,
    fallsApartAt: null,
    ...changes,
  }
}

export function ended(ball: number, changes: Partial<SnowballEnded> = {}): SnowballEnded {
  return {
    type: 'snowballEnded',
    ball,
    end: 'GROUND',
    time: 2000,
    x: 15,
    z: 5.5,
    height: 0,
    target: null,
    points: 0,
    wall: null,
    balloon: null,
    ...changes,
  }
}

/** Anna of the red team on the left against Carla of the blue team. */
export function snowballFightView(changes: Partial<SnowballFightView> = {}): SnowballFightView {
  return {
    phase: 'playing',
    me: null,
    left: 'RED',
    throwers: [
      thrower('Anna'),
      thrower('Carla', {
        team: 'BLUE',
        walk: { x: 19, z: 5.5, speedX: 0, speedZ: 0, since: 0, leftSide: false },
      }),
    ],
    flying: [],
    walls: [{ id: 0, team: 'RED', x: 9.2, z: 5.5, left: 10 }],
    balloons: [],
    roundPoints: null,
    ...changes,
  }
}
