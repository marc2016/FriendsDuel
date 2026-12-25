import type {
  AlarmPicture,
  AlienAlarmEffectUnion,
  AlienAlarmView,
  AlienKind,
  AlienPower,
  Burst,
  SeenAlien,
  SeenDefender,
} from '@/generated/messages'
import { OtherWalks } from '@/rounds/moving/otherWalks'
import { spreadIn } from '@/rounds/moving/spread'
import type { RoundEffect } from '@/rounds/roundTypes'
import { FIELD, angleTo, helpedAngle, nearestEdge, type Point } from './field'

const REPORT_MILLIS = 100
// So often the own aim goes to the server at most; it counts only once in a tick there.
const SEND_MILLIS = 100

export type Send = (command: string) => void

type Aim = { angle: number; fires: boolean }

/**
 * Everything this device knows about the field at a moment: the last view, the pictures since then
 * and the own aim, which is ahead of the server.
 */
export class AlarmWatch {
  private view: AlienAlarmView
  private picture: AlarmPicture
  private walks = AlarmWatch.walksOfAliens()
  private waiting: { time: number; burst: Burst }[] = []
  private aim: Aim | null = null
  private sent = ''
  private sentAt = -Infinity
  private mayAct = false
  private spread = 1

  constructor(
    view: AlienAlarmView,
    private readonly send: Send = () => {},
    private readonly now = () => performance.now(),
  ) {
    this.view = view
    this.picture = view.picture
  }

  private static walksOfAliens() {
    return new OtherWalks<SeenAlien>(({ id }) => id, {
      reportMillis: REPORT_MILLIS,
      leastDelayMillis: 120,
      evenedOver: 1,
    })
  }

  viewSays(view: AlienAlarmView) {
    if (view.half !== this.view.half || view.phase !== this.view.phase) {
      this.walks = AlarmWatch.walksOfAliens()
      this.waiting = []
      this.aim = null
      this.sent = ''
    }
    this.view = view
    this.picture = view.picture
  }

  movementSays(movement: RoundEffect) {
    const said = movement as AlienAlarmEffectUnion
    if (said.type !== 'aliensMoved') {
      return
    }
    const { picture } = said
    this.picture = picture
    this.walks.serverSays(picture.time, picture.aliens, this.now())
    this.waiting.push(...picture.bursts.map((burst) => ({ time: picture.time, burst })))
  }

  /** Whether the own actions count, which they do not while the evening is paused. */
  letAct(mayAct: boolean) {
    this.mayAct = mayAct
    if (!mayAct) {
      this.release()
    }
  }

  isPlayed() {
    return this.view.phase === 'playing'
  }

  me() {
    return this.view.me
  }

  sides() {
    return this.view.sides
  }

  defendingTeam() {
    return this.view.defenders
  }

  left() {
    return this.picture.left
  }

  gates() {
    return this.picture.gates
  }

  aliens(): SeenAlien[] {
    if (!this.isPlayed()) {
      return []
    }
    const at = this.walks.timeShown(this.now())
    return at === -Infinity ? this.view.picture.aliens : this.walks.shown(this.now())
  }

  /** The defenders to draw, the own one as it is on this device. */
  defenders(): SeenDefender[] {
    return this.picture.defenders.map((defender) =>
      defender.nickname === this.view.me && this.aim
        ? {
            ...defender,
            angle: this.aim.angle,
            shoots: this.aim.fires && !defender.hot && !defender.jammed,
          }
        : defender,
    )
  }

  /** The bursts that belong to what is shown now, each one once. */
  takeBursts(): Burst[] {
    const at = this.walks.timeShown(this.now())
    const due = this.waiting.filter(({ time }) => time <= at)
    this.waiting = this.waiting.filter(({ time }) => time > at)
    return due.map(({ burst }) => burst)
  }

  mine() {
    return this.picture.defenders.find(({ nickname }) => nickname === this.view.me)
  }

  /** What the attacker on this side can spend. */
  crystalsOf(nickname: string) {
    return this.picture.attackers.find((attacker) => attacker.nickname === nickname)?.energy ?? 0
  }

  /** The colours of the attackers whose aliens are fast now. */
  fastColours(): ReadonlySet<number> {
    return new Set(this.picture.attackers.filter(({ turbo }) => turbo).map(({ colour }) => colour))
  }

  /** Whether this device may know where the ghosts are. */
  seesGhosts() {
    return this.mySide() !== undefined
  }

  myEnergy() {
    return this.view.me ? this.crystalsOf(this.view.me) : 0
  }

  mySide() {
    return this.view.sides.find(({ nickname }) => nickname === this.view.me)
  }

  aimAt(point: Point) {
    const mine = this.mine()
    if (mine) {
      this.aimTo(angleTo(mine, point))
    }
  }

  /** The field is so much wider on this screen, so the stick points elsewhere than in the rules. */
  isSpread(spread: number) {
    this.spread = spread
  }

  /** Aims with the stick, which is less exact than a finger or a mouse and gets a little help. */
  steer({ x, y }: Point) {
    const mine = this.mine()
    if (mine && (x !== 0 || y !== 0)) {
      const wanted = (Math.round((Math.atan2(y, x / this.spread) * 180) / Math.PI) + 360) % 360
      this.aimTo(helpedAngle(mine, wanted, this.aliens()))
    }
  }

  hold() {
    if (this.mayAct && this.isPlayed() && this.mine()) {
      this.aim = { angle: this.aim?.angle ?? this.mine()!.angle, fires: true }
      this.tell(true)
    }
  }

  release() {
    if (this.aim?.fires) {
      this.aim = { ...this.aim, fires: false }
      this.tell(true)
    }
  }

  /** Sends the kind from the place of the own side nearest to the point. */
  sendAlien(kind: AlienKind, point: Point) {
    const side = this.mySide()
    if (this.mayAct && this.isPlayed() && side) {
      this.send(`send ${this.view.half} ${kind} ${nearestEdge(point, side.section)}`)
    }
  }

  usePower(power: AlienPower) {
    if (this.mayAct && this.isPlayed() && this.mySide()) {
      this.send(`power ${this.view.half} ${power}`)
    }
  }

  /** Called for every picture on the screen: tells the server where the own laser points. */
  advance() {
    this.tell(false)
  }

  private aimTo(angle: number) {
    if (this.mayAct && this.isPlayed()) {
      this.aim = { angle, fires: this.aim?.fires ?? false }
      this.tell(false)
    }
  }

  private tell(atOnce: boolean) {
    if (!this.aim || !this.isPlayed()) {
      return
    }
    const command = `aim ${this.view.half} ${this.aim.angle} ${this.aim.fires ? 'on' : 'off'}`
    if (command !== this.sent && (atOnce || this.now() - this.sentAt >= SEND_MILLIS)) {
      this.sent = command
      this.sentAt = this.now()
      this.send(command)
    }
  }
}

/** From a place on the screen to a place on the field, which fills the element as far as it can. */
export function fieldPoint(
  { left, top, width, height }: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>,
  clientX: number,
  clientY: number,
): Point {
  const spread = spreadIn({ width, height }, FIELD)
  const scale = Math.min(width / (FIELD.width * spread), height / FIELD.height) || 1
  return {
    x: (clientX - left - width / 2) / scale / spread + FIELD.width / 2,
    y: (clientY - top - height / 2) / scale + FIELD.height / 2,
  }
}
