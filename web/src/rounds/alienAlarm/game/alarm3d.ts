import type { Burst } from '@/generated/messages'
import {
  ALIEN_ALARM_PALETTE,
  LASERS,
  attackerColour,
  dimmed,
  energyColour,
} from '@/looks/alienAlarm/palette'
import { inTurns, startField3d, tenth, turnedTowards, wholeField } from '@/looks/stage3d/fields'
import { spreadIn, spreadOut } from '@/rounds/moving/spread'
import type { AlarmGame } from './AlarmGame'
import type { AlarmWatch } from './AlarmWatch'
import { FIELD, LASER_HEIGHT, MIDDLE, edgePlace, laserEnd } from './field'

// The same times as in AlarmGame.ts.
const BURST_MILLIS = 420
const WAVE_MILLIS = 700
const TURN_MILLIS = 70
const SIDE_STEP = 8

/** Shows the moon in the 3D show, with the same functions as `startAlarm` of AlarmGame.ts. */
export function startAlarm(parent: HTMLElement, watch: AlarmWatch): AlarmGame {
  let spread = 1
  let scenery: object = {}
  let sceneryFor = ''
  let waveAt = -Infinity
  let bursts: (Burst & { at: number })[] = []
  const angles = new Map<string, number>()

  const across = (x: number) => tenth(spreadOut(x, spread, FIELD))

  /** The moon, and the part of the edge from which each attacker comes. */
  const sceneryNow = () => {
    const sides = watch.sides()
    const me = watch.me()
    const key = JSON.stringify([spread, sides, me])
    if (key === sceneryFor) return scenery
    sceneryFor = key
    const attacks = sides.some(({ nickname }) => nickname === me)
    scenery = {
      ...FIELD,
      spread,
      middle: MIDDLE,
      sides: sides.map(({ nickname, colour, section }) => {
        const mine = nickname === me
        const plain = attackerColour(colour)
        const lamps: number[] = []
        for (let edge = section.from + 4; edge < section.to - 4; edge += SIDE_STEP) {
          const { x, y } = edgePlace(edge)
          lamps.push(across(x), y)
        }
        const middle = edgePlace(Math.round((section.from + section.to) / 2))
        return {
          name: mine ? 'Du' : nickname,
          mine,
          colour: plain,
          lampColour: attacks && !mine ? dimmed(plain) : plain,
          lamps,
          x: across(middle.x),
          y: middle.y,
        }
      }),
    }
    return scenery
  }

  const stop = startField3d({
    element: parent,
    game: 'alienAlarm',
    scenery: sceneryNow,
    picture: (size, millis) => {
      const now = performance.now()
      const wide = spreadIn(size, FIELD)
      if (wide !== spread) {
        spread = wide
        watch.isSpread(spread)
      }
      watch.advance()
      const aliens = watch.aliens()
      const playing = watch.isPlayed()
      const left = watch.left()
      const hits = new Set<number>()
      const fast = watch.fastColours()
      const defenders = watch.defenders().map((defender) => {
        const { nickname, x, y } = defender
        const mine = nickname === watch.me()
        const wanted = (defender.angle * Math.PI) / 180
        const angle = turnedTowards(
          angles.get(nickname) ?? wanted,
          wanted,
          mine ? 1 : millis / TURN_MILLIS,
        )
        angles.set(nickname, angle)
        const end =
          defender.shoots && playing
            ? laserEnd(defender, (angle * 180) / Math.PI, aliens)
            : undefined
        if (end?.hit !== undefined) hits.add(end.hit)
        return {
          name: nickname,
          mine,
          x: across(x),
          y: tenth(y),
          // Which way the angle of the rules points on the spread field.
          angle: inTurns(Math.atan2(Math.sin(angle), Math.cos(angle) * spread)),
          jammed: defender.jammed,
          hot: defender.hot,
          laser: end && [across(end.x), tenth(end.y)],
          hits: end?.hit !== undefined,
        }
      })
      bursts = [
        ...bursts.filter(({ at }) => now - at < BURST_MILLIS),
        ...watch.takeBursts().map((burst) => ({ ...burst, at: now })),
      ]
      const seen = wholeField(size, { width: FIELD.width * spread, height: FIELD.height })
      const wave = (now - waveAt) / WAVE_MILLIS
      return {
        windows: [{ seen: [FIELD.width / 2, FIELD.height / 2, seen[2]] }],
        pixel: seen[2] / size.height,
        left,
        energyColour: energyColour(left),
        laserColour: LASERS[watch.defendingTeam()],
        laserHeight: LASER_HEIGHT,
        crystals: watch.sides().map(({ nickname }) => watch.crystalsOf(nickname)),
        gates: (playing ? watch.gates() : []).map(({ edge, colour }) => {
          const { x, y } = edgePlace(edge)
          return { x: across(x), y, colour: attackerColour(colour) }
        }),
        defenders,
        aliens: aliens.map(({ id, kind, colour, x, y, health, hidden }) => ({
          id,
          kind,
          colour: attackerColour(colour),
          x: across(x),
          y: tenth(y),
          health: Math.round(health),
          healthColour: energyColour(health),
          // What a hidden ghost shows to its own team and to all others.
          seen: hidden ? (watch.seesGhosts() ? 0.5 : 0.1) : 1,
          fast: fast.has(colour) && !hidden,
          hit: hits.has(id),
        })),
        bursts: bursts.map(({ at, x, y, colour, arrived }) => ({
          x: across(x),
          y,
          colour: arrived ? ALIEN_ALARM_PALETTE.empty : attackerColour(colour),
          arrived,
          part: (now - at) / BURST_MILLIS,
        })),
        wave: wave < 1 ? wave : null,
      }
    },
  })
  return {
    shockWave: () => {
      waveAt = performance.now()
    },
    stop,
  }
}
