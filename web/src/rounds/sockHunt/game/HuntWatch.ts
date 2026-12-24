import type {
  PegThrown,
  SeenAim,
  SeenHunter,
  Sock,
  SockHuntEffectUnion,
  SockHuntView,
  Team,
} from '@/generated/messages'
import type { RoundEffect, SignalAt } from '@/rounds/roundTypes'
import { NEAREST_FIRST, fliesAt, isOver, looksLike, placeOf, within, type Point } from './yard'

export const PEGS = 5
const RELOAD_MILLIS = 1000
const SEND_MILLIS = 100
/** How fast the stick moves the crosshair at most, in pixels of the yard each second. */
const STICK_SPEED = 330
/** Over a sock the crosshair moves slower, because a thumb aims less exactly than a mouse. */
const SLOWED = 0.45
/** So much of the way of that sock the crosshair goes along, or a thumb could hardly follow it. */
const CARRIED = 0.7
const NEWS_MILLIS = 1600

export type Send = (command: string, durationMillis?: number) => void

/** A peg on its way: `shown` is false for the own one, which already flies on this device. */
export type Thrown = { nickname: string; point: Point }
export type Landed = PegThrown

/**
 * Everything this device knows about the hunt at a moment: the last view, what came since then, and
 * the own crosshair and pegs, which are ahead of the server.
 */
export class HuntWatch {
  private view: SockHuntView
  private signalAt: SignalAt = null
  private stoppedAt = -Infinity
  private caught = new Map<number, Team>()
  private hunters = new Map<string, SeenHunter>()
  private aims = new Map<string, Point>()
  private catAwakeUntil = 0
  private pegs = 0
  private readyAt = 0
  private aim: Point
  private tilt: Point = { x: 0, y: 0 }
  private sent = ''
  private sentAt = -Infinity
  private mayAct = false
  private thrown: Thrown[] = []
  private landed: Landed[] = []
  private news: { text: string; until: number } | null = null

  constructor(
    view: SockHuntView,
    private readonly send: Send = () => {},
    private readonly now = () => Date.now(),
  ) {
    this.view = view
    this.aim = { x: 0, y: 0 }
    this.viewSays(view)
    const mine = this.mine()
    this.aim = mine ? { x: mine.x, y: mine.y } : this.aim
  }

  viewSays(view: SockHuntView) {
    this.view = view
    this.caught = new Map(view.caught.map(({ sock, team }) => [sock, team]))
    this.hunters = new Map(view.hunters.map((hunter) => [hunter.nickname, hunter]))
    this.aims = new Map(view.hunters.map(({ nickname, x, y }) => [nickname, { x, y }]))
    this.catAwakeUntil = view.catAwakeUntil
    this.pegs = view.pegs
    this.readyAt = view.readyAt
  }

  /** The hunt begins at this moment of the device's clock; `null` while the evening is paused. */
  startsAt(signalAt: SignalAt) {
    if (signalAt === null) {
      this.stoppedAt = this.time()
    }
    this.signalAt = signalAt
  }

  /** Milliseconds since the hunt began; below 0 before that. */
  time() {
    return this.signalAt === null ? this.stoppedAt : Math.round(this.now() - this.signalAt)
  }

  letAct(mayAct: boolean) {
    this.mayAct = mayAct
  }

  movementSays(movement: RoundEffect) {
    const said = movement as SockHuntEffectUnion
    if (said.type === 'aimsMoved') {
      said.aims.forEach((aim) => this.aimSays(aim))
    } else if (said.type === 'pegThrown') {
      this.throwSays(said)
    }
  }

  private aimSays({ nickname, x, y }: SeenAim) {
    this.aims.set(nickname, { x, y })
  }

  private throwSays(peg: PegThrown) {
    const { nickname, team, x, y, time, sock, points, pair } = peg
    this.aims.set(nickname, { x, y })
    if (nickname !== this.view.me) {
      this.thrown.push({ nickname, point: { x, y } })
    }
    this.landed.push(peg)
    const hunter = this.hunters.get(nickname)
    if (hunter) {
      this.hunters.set(nickname, {
        ...hunter,
        points: hunter.points + points,
        socks: hunter.socks + (sock === null ? 0 : 1),
        pairs: hunter.pairs + (pair ? 1 : 0),
      })
    }
    if (sock !== null) {
      this.caught.set(sock, team)
    } else if (points < 0) {
      this.catAwakeUntil = time + 3000
    }
    if (nickname === this.view.me && points !== 0) {
      this.news = { text: newsOf(peg, this.view.socks), until: this.time() + NEWS_MILLIS }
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
    return this.view.me === null ? undefined : this.hunters.get(this.view.me)
  }

  allHunters() {
    return [...this.hunters.values()]
  }

  sumOf(team: Team) {
    const points = this.allHunters()
      .filter((hunter) => hunter.team === team)
      .reduce((sum, hunter) => sum + hunter.points, 0)
    return Math.max(0, points)
  }

  /** The socks in the air, the farthest first, as they are drawn. */
  flying(): Sock[] {
    if (!this.isPlayed()) {
      return []
    }
    const time = this.time()
    return this.view.socks
      .filter((sock) => fliesAt(sock, time) && !this.caught.has(sock.id))
      .sort((a, b) => NEAREST_FIRST.indexOf(b.distance) - NEAREST_FIRST.indexOf(a.distance))
  }

  sock(id: number) {
    return this.view.socks[id]
  }

  hanging() {
    return [...this.caught.keys()].map((id) => this.view.socks[id])
  }

  /** The teams that already have the partner of this sock. */
  wantedBy(sock: Sock): Team[] {
    if (sock.colour === 'GOLD') {
      return []
    }
    return (['RED', 'BLUE'] as const).filter(
      (team) =>
        [...this.caught].filter(
          ([id, owner]) => owner === team && looksLike(this.view.socks[id], sock),
        ).length %
          2 ===
        1,
    )
  }

  isCatAwake() {
    return this.isPlayed() && this.time() < this.catAwakeUntil
  }

  /** Where everybody aims, the own crosshair as it is on this device. */
  crosshairs() {
    return this.allHunters().map((hunter) => ({
      nickname: hunter.nickname,
      colour: hunter.colour,
      mine: hunter.nickname === this.view.me,
      point: hunter.nickname === this.view.me ? this.aim : this.aims.get(hunter.nickname)!,
    }))
  }

  myAim() {
    return this.aim
  }

  /** The pegs in the hand; while they are being fetched there are none. */
  pegsLeft() {
    return this.isReloading() ? 0 : this.pegs
  }

  isReloading() {
    return this.isPlayed() && this.time() < this.readyAt
  }

  /** What the last throw of this player brought, for a moment. */
  lastNews() {
    return this.news && this.time() < this.news.until ? this.news.text : ''
  }

  takeThrown() {
    return this.thrown.splice(0)
  }

  takeLanded() {
    return this.landed.splice(0)
  }

  aimAt(point: Point) {
    if (this.canAim()) {
      this.aim = within(point)
      this.tellAim()
    }
  }

  /** The stick was pushed this far to each side, 100 is all the way. */
  steer(tilt: Point) {
    this.tilt = tilt
  }

  /** Called for every picture on the screen. */
  advance(millis: number) {
    const push = Math.min(1, Math.hypot(this.tilt.x, this.tilt.y) / 100)
    if (push > 0 && this.canAim()) {
      const time = this.time()
      const over = this.flying()
        .filter((sock) => isOver(sock, time, this.aim))
        .at(-1)
      // A little push moves it much slower than a full one, so that both far and exact is possible.
      const speed = STICK_SPEED * push * (over ? SLOWED : 1)
      const step = (speed * millis) / 1000 / 100
      const carried = over ? placeOf(over, time).x - placeOf(over, time - millis).x : 0
      this.aim = within({
        x: this.aim.x + this.tilt.x * step + carried * CARRIED,
        y: this.aim.y + this.tilt.y * step,
      })
    }
    this.tellAim()
  }

  /** Throws a peg at the point, by default where the crosshair is. Says whether one was there. */
  throwPeg(point = this.aim) {
    const time = this.time()
    if (!this.canAim() || !this.isPlayed() || this.pegs === 0 || time < this.readyAt) {
      return false
    }
    this.aim = within(point)
    const { x, y } = rounded(this.aim)
    this.sent = `aim ${x} ${y}`
    this.send(`throw ${x} ${y}`, time)
    this.thrown.push({ nickname: this.view.me!, point: { x, y } })
    this.pegs -= 1
    if (this.pegs === 0) {
      this.fetchPegs(time)
    }
    return true
  }

  reload() {
    if (this.canAim() && this.isPlayed() && this.pegs < PEGS && !this.isReloading()) {
      this.send('reload', this.time())
      this.fetchPegs(this.time())
    }
  }

  private fetchPegs(time: number) {
    this.pegs = PEGS
    this.readyAt = time + RELOAD_MILLIS
  }

  private canAim() {
    return this.mayAct && this.view.me !== null
  }

  private tellAim() {
    if (!this.canAim() || !this.isPlayed()) {
      return
    }
    const { x, y } = rounded(this.aim)
    const command = `aim ${x} ${y}`
    if (command !== this.sent && this.now() - this.sentAt >= SEND_MILLIS) {
      this.sent = command
      this.sentAt = this.now()
      this.send(command)
    }
  }
}

function rounded({ x, y }: Point): Point {
  return { x: Math.round(x), y: Math.round(y) }
}

function newsOf({ sock, points, pair }: PegThrown, socks: Sock[]) {
  if (sock === null) {
    return `Die Katze! −${-points}`
  }
  if (pair) {
    return `Ein Paar! +${points}`
  }
  return socks[sock].colour === 'GOLD' ? `Goldsocke! +${points}` : `+${points}`
}
