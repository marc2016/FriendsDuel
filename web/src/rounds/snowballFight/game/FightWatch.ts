import type {
  SeenThrower,
  Snowball,
  SnowballEnded,
  SnowballFightEffectUnion,
  SnowballFightView,
  SnowballKind,
  Team,
} from '@/generated/messages'
import type { RoundEffect, SignalAt } from '@/rounds/roundTypes'
import {
  LEAST_PULL,
  MOST_BALLS,
  RISES,
  aimOf,
  balloonAt,
  formedSize,
  placeOfWalk,
  previewOf,
  sizeOf,
  stoppedAt,
  turnedAt,
  type Aim,
  type Point,
  type Throw,
} from './field'

export type Send = (command: string, durationMillis: number) => void

/** An end that is due on the screen, with the ball it belongs to. */
export type Ended = SnowballEnded & { thrown: Snowball }

/**
 * The balls are shown so much later than they fly in the rules. By then the message with the end
 * of a ball is here, so that no ball flies on through somebody it has hit.
 */
export const SHOWN_LATER_MILLIS = 120
const SEND_MILLIS = 100
/** After this a throw that the server did not confirm no longer keeps the player from acting. */
const PENDING_MILLIS = 1000
const NEWS_MILLIS = 1800
/** Directions are told in steps of so many degrees, so that a trembling thumb sends little. */
const DEGREE_STEP = 15

/**
 * Everything this device knows about the fight at a moment: the last view, what came since then,
 * and what the own player does, which is ahead of the server.
 */
export class FightWatch {
  private view: SnowballFightView
  private signalAt: SignalAt = null
  private stoppedAt = -Infinity
  private throwers = new Map<string, SeenThrower>()
  private flying = new Map<number, Snowball>()
  private ends = new Map<number, SnowballEnded>()
  private mayAct = false
  private direction: Point = { x: 0, y: 0 }
  private going: number | null = null
  private wantsToForm = false
  private sentAt = -Infinity
  private thrownAt = -Infinity
  private pull: Point | null = null
  private wanted: SnowballKind | null = null
  private way: Throw = 'high'
  private news: { text: string; until: number } | null = null

  constructor(
    view: SnowballFightView,
    private readonly send: Send = () => {},
    private readonly now = () => Date.now(),
  ) {
    this.view = view
    this.viewSays(view)
  }

  viewSays(view: SnowballFightView) {
    this.view = view
    this.throwers = new Map(view.throwers.map((thrower) => [thrower.nickname, thrower]))
    const known = new Set(view.flying.map(({ id }) => id))
    for (const id of this.flying.keys()) {
      // A ball whose end is still to be shown stays until then.
      if (!known.has(id) && !this.ends.has(id)) {
        this.flying.delete(id)
      }
    }
    view.flying.forEach((ball) => this.flying.set(ball.id, ball))
  }

  /** The fight begins at this moment of the device's clock; `null` while the evening is paused. */
  startsAt(signalAt: SignalAt) {
    if (signalAt === null) {
      this.stoppedAt = this.time()
    }
    this.signalAt = signalAt
  }

  /** Milliseconds since the fight began; below 0 before that. */
  time() {
    return this.signalAt === null ? this.stoppedAt : Math.round(this.now() - this.signalAt)
  }

  letAct(mayAct: boolean) {
    this.mayAct = mayAct
    if (!mayAct) {
      this.pull = null
      this.wantsToForm = false
    }
  }

  movementSays(movement: RoundEffect) {
    const said = movement as SnowballFightEffectUnion
    if (said.type === 'throwerChanged') {
      this.throwerSays(said.thrower)
    } else if (said.type === 'snowballThrown') {
      this.flying.set(said.ball.id, said.ball)
      if (said.ball.nickname === this.view.me) {
        this.thrownAt = -Infinity
      }
    } else if (said.type === 'snowballEnded') {
      this.endSays(said)
    }
  }

  private throwerSays(thrower: SeenThrower) {
    this.throwers.set(thrower.nickname, thrower)
    // A hit stops the own walk; an answer to the start of the walk that is still on its way
    // must not look like one.
    const stands = thrower.walk.speedX === 0 && thrower.walk.speedZ === 0
    if (thrower.nickname === this.view.me && stands && this.now() - this.sentAt > 400) {
      this.going = null
    }
  }

  private endSays(ended: SnowballEnded) {
    const ball = this.flying.get(ended.ball)
    if (!ball) {
      return
    }
    this.ends.set(ended.ball, ended)
    const { wall, balloon, target, points } = ended
    this.view = {
      ...this.view,
      walls: this.view.walls.map((each) => (each.id === wall?.id ? wall : each)),
      balloons: this.view.balloons.map((each) =>
        each.id === balloon ? { ...each, caught: true } : each,
      ),
    }
    const text = newsOf(ended, ball.nickname === this.view.me, target === this.view.me)
    if (text) {
      this.news = {
        text: points > 0 && target !== this.view.me ? `${text} +${points}` : text,
        until: this.time() + NEWS_MILLIS,
      }
    }
  }

  phase() {
    return this.view.phase
  }

  isPlayed() {
    return this.view.phase === 'playing' && this.time() >= 0
  }

  me() {
    return this.view.me
  }

  mine() {
    return this.view.me === null ? undefined : this.throwers.get(this.view.me)
  }

  allThrowers() {
    return [...this.throwers.values()]
  }

  walls() {
    return this.view.walls
  }

  sumOf(team: Team) {
    return this.allThrowers()
      .filter((thrower) => thrower.team === team)
      .reduce((sum, thrower) => sum + thrower.points, 0)
  }

  /** The moment that the picture shows. */
  shownTime() {
    return this.time() - SHOWN_LATER_MILLIS
  }

  /** The balls that are in the air in the picture. */
  shownBalls(): Snowball[] {
    const time = this.shownTime()
    return [...this.flying.values()].filter(
      ({ id, thrownAt }) => thrownAt <= time && (this.ends.get(id)?.time ?? Infinity) > time,
    )
  }

  /** The ends that the picture has reached since the last time. */
  takeEnds(): Ended[] {
    const due = [...this.ends.values()].filter(({ time }) => time <= this.shownTime())
    return due.flatMap((ended) => {
      const thrown = this.flying.get(ended.ball)
      this.ends.delete(ended.ball)
      this.flying.delete(ended.ball)
      return thrown ? [{ ...ended, thrown }] : []
    })
  }

  balloon() {
    if (!this.isPlayed()) {
      return undefined
    }
    const places = this.view.balloons.map((balloon) => balloonAt(balloon, this.shownTime()))
    return places.find((place) => place !== undefined)
  }

  isFrozen(thrower = this.mine()) {
    return this.isPlayed() && thrower !== undefined && this.time() < thrower.frozenUntil
  }

  /** Whether the own ball is on its way, until which the own player stands still. */
  hasBallInTheAir() {
    return (
      this.now() - this.thrownAt < PENDING_MILLIS ||
      [...this.flying.values()].some(
        ({ id, nickname }) => nickname === this.view.me && !this.ends.has(id),
      )
    )
  }

  private isFree() {
    return (
      this.mayAct &&
      this.isPlayed() &&
      this.mine() !== undefined &&
      !this.isFrozen() &&
      !this.hasBallInTheAir()
    )
  }

  /** The player wants to go this way; how far the stick is pushed makes no difference. */
  steer(direction: Point) {
    this.direction = direction
  }

  /** Forms a ball for as long as this is wanted. */
  form(wanted: boolean) {
    this.wantsToForm = wanted && this.mayAct
    this.advance()
  }

  /** The size of the ball in the making, 0 if it is still none. */
  formed() {
    const mine = this.mine()
    return mine && mine.duckedAt !== null && mine.balls.length < MOST_BALLS
      ? formedSize(mine.duckedAt, this.time())
      : 0
  }

  isDucked() {
    return this.mine()?.duckedAt != null
  }

  /** The ball that is thrown next. */
  chosen(): SnowballKind | undefined {
    const balls = this.mine()?.balls ?? []
    return this.wanted && balls.includes(this.wanted) ? this.wanted : balls[0]
  }

  choose(kind: SnowballKind) {
    this.wanted = kind
  }

  throwing() {
    return this.way
  }

  throwLike(way: Throw) {
    this.way = way
  }

  /** Pulled so far from where the finger touched, in pixels of the picture; `null` gives up. */
  pullTo(pull: Point | null) {
    this.pull = this.mayAct ? pull : null
  }

  aim(): Aim | undefined {
    const mine = this.mine()
    return this.pull && mine && Math.hypot(this.pull.x, this.pull.y) >= LEAST_PULL
      ? aimOf(this.pull, mine.walk.leftSide)
      : undefined
  }

  /** Where the ball would fly at first, while the player aims. */
  preview() {
    const aim = this.aim()
    const mine = this.mine()
    return aim && mine && this.isPlayed() && !this.isDucked() && this.chosen()
      ? previewOf(placeOfWalk(mine.walk, this.time()), aim, RISES[this.way], mine.walk.leftSide)
      : []
  }

  /** Lets go of the pulled ball. Says whether it flies. */
  letFly() {
    const aim = this.aim()
    const kind = this.chosen()
    const mine = this.mine()
    this.pull = null
    if (!aim || !kind || !mine || !this.isFree() || this.isDucked()) {
      return false
    }
    this.tell(`throw ${kind} ${aim.aside} ${RISES[this.way]} ${aim.power}`)
    this.thrownAt = this.now()
    this.going = null
    const balls = [...mine.balls]
    balls.splice(balls.indexOf(kind), 1)
    this.throwers.set(mine.nickname, { ...mine, balls, walk: stoppedAt(mine.walk, this.time()) })
    return true
  }

  /** Called for every picture on the screen. */
  advance() {
    const mine = this.mine()
    if (!mine || !this.isFree()) {
      return
    }
    const time = this.time()
    if (this.wantsToForm !== (mine.duckedAt !== null)) {
      this.tell(this.wantsToForm ? 'duck' : 'stand')
      this.going = null
      const size = mine.duckedAt === null ? 0 : this.formed()
      this.throwers.set(mine.nickname, {
        ...mine,
        walk: stoppedAt(mine.walk, time),
        duckedAt: this.wantsToForm ? time : null,
        balls: size > 0 ? [...mine.balls, `SIZE_${size}` as SnowballKind] : mine.balls,
      })
      return
    }
    const wanted = mine.duckedAt !== null || this.pull ? null : degreesOf(this.direction)
    if (wanted !== this.going && this.now() - this.sentAt >= SEND_MILLIS) {
      this.tell(wanted === null ? 'stop' : `walk ${wanted}`)
      this.going = wanted
      this.throwers.set(mine.nickname, {
        ...mine,
        walk: wanted === null ? stoppedAt(mine.walk, time) : turnedAt(mine.walk, time, wanted),
      })
    }
  }

  private tell(command: string) {
    this.sentAt = this.now()
    this.send(command, this.time())
  }

  /** What just happened to the player, for a moment. */
  lastNews() {
    return this.news && this.time() < this.news.until ? this.news.text : ''
  }

  /** What the player can do at the moment, in a few words. */
  hint() {
    if (this.isFrozen()) {
      return 'Eingefroren!'
    }
    if (this.hasBallInTheAir()) {
      return 'Dein Ball fliegt …'
    }
    if (this.isDucked()) {
      const size = this.formed()
      const full = (this.mine()?.balls.length ?? 0) >= MOST_BALLS
      return full ? 'Geduckt, Hände voll' : size > 0 ? `Größe ${size}` : 'Schnee sammeln …'
    }
    return this.chosen() ? '' : 'Kein Ball mehr: Forme einen!'
  }
}

function degreesOf({ x, y }: Point) {
  if (x === 0 && y === 0) {
    return null
  }
  const degrees = (Math.atan2(y, x) * 180) / Math.PI
  return (((Math.round(degrees / DEGREE_STEP) * DEGREE_STEP) % 360) + 360) % 360
}

function newsOf({ end, target }: SnowballEnded, mine: boolean, me: boolean) {
  if (me && end === 'HIT') {
    return 'Getroffen!'
  }
  if (!mine) {
    return ''
  }
  switch (end) {
    case 'HIT':
      return `${target} getroffen!`
    case 'FELL_APART':
      return 'Zerfallen!'
    case 'BALLOON':
      return 'Riesenschneeball!'
    case 'WALL':
      return 'In die Mauer!'
    case 'HARMLESS':
      return 'Noch geschützt!'
    default:
      return 'Daneben!'
  }
}

/** The kinds in the hand with how large they are, for the buttons. */
export function ballName(kind: SnowballKind) {
  return kind === 'GIANT' ? 'Riesenball' : `Größe ${sizeOf(kind)}`
}
