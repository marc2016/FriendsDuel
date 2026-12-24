import type {
  Costume,
  HideAndSeekEffectUnion,
  HideAndSeekFigure,
  HideAndSeekView,
  Thing,
  WorldPlace,
} from '@/generated/messages'
import { OtherWalks } from '@/rounds/moving/otherWalks'
import type { RoundEffect } from '@/rounds/roundTypes'
import { OwnWalk } from '@/rounds/moving/ownWalk'
import { FULL_SPEED, PACE_IN_COSTUME } from '@/rounds/moving/steps'
import type { Point } from '@/rounds/moving/worldMap'
import { WORLD } from './worldMap'

// Until the server has answered, the own choice of a costume counts.
const COSTUME_ANSWER_MILLIS = 1000
const nicknameOf = ({ nickname }: HideAndSeekFigure) => nickname
const STILL: Point = { x: 0, y: 0 }

export type Send = (command: string) => void

/**
 * Everything this device knows about the world at a moment: the last view, the movements since then
 * and the own steps that are ahead of the server. It holds no hiding place the server did not send.
 */
export class Watch {
  private view: HideAndSeekView
  private lit = new OtherWalks(nicknameOf)
  private hidden = new OtherWalks(nicknameOf)
  private litThings: Thing[] | null = null
  private hasLit = false
  private hasHidden = false
  private own: OwnWalk | null = null
  private costume: Costume | null = null
  private dressedAt = -Infinity
  private rustling: { place: WorldPlace; at: number }[] = []
  private readonly now: () => number
  private mayWalk = false

  constructor(
    view: HideAndSeekView,
    private readonly send: Send = () => {},
    now = () => performance.now(),
  ) {
    this.now = now
    this.view = view
    this.beginHalf()
  }

  viewSays(view: HideAndSeekView) {
    const before = this.view
    this.view = view
    if (view.half !== before.half || view.ofTheHiders !== before.ofTheHiders) {
      this.beginHalf()
    } else if (view.phase !== before.phase) {
      this.hasLit = false
      this.hasHidden = false
      this.litThings = null
    }
    const mine = this.mineIn(view.figures)
    if (mine) {
      this.ownFigureIs(mine)
    }
  }

  movementSays(movement: RoundEffect) {
    const said = movement as HideAndSeekEffectUnion
    if (said.type === 'litWalks') {
      this.lit.serverSays(said.time, said.figures, this.now())
      this.hasLit = true
      this.litThings = said.things
      this.rustling = [
        ...this.rustling.filter(({ at }) => this.now() - at < 600),
        ...said.rustles.map((place) => ({ place, at: this.now() })),
      ]
    } else if (said.type === 'hiddenWalks') {
      this.hidden.serverSays(said.time, said.figures, this.now())
      this.hasHidden = true
    } else {
      return
    }
    const mine = this.mineIn(said.figures)
    if (mine) {
      this.ownFigureIs(mine)
    }
  }

  /** Whether the own figure may walk, which it may not while the evening is paused. */
  letWalk(mayWalk: boolean) {
    this.mayWalk = mayWalk
  }

  /** Moves the own figure on by the time since the last picture. */
  advance(millis: number, direction: Point) {
    this.own?.advance(
      millis,
      this.walksNow() ? direction : STILL,
      this.costume ? PACE_IN_COSTUME : 1,
    )
  }

  dress(costume: Costume | null) {
    this.costume = costume
    this.dressedAt = this.now()
    this.send(`costume ${costume ?? 'NONE'}`)
  }

  ownCostume() {
    return this.costume
  }

  corrected() {
    return this.own?.corrected ?? 0
  }

  /** The figures to draw, the own one where it is on this device. */
  figures(direction: Point = STILL): HideAndSeekFigure[] {
    return this.known().map((figure) => {
      if (figure.nickname !== this.view.me || !this.own || !this.isPlayed()) {
        return figure
      }
      const walks = this.walksNow() && (direction.x !== 0 || direction.y !== 0)
      return {
        ...figure,
        ...this.own.shown(),
        ...(walks && { lookX: direction.x, lookY: direction.y, ducked: false }),
        costume: figure.seeks || figure.found ? null : this.costume,
      }
    })
  }

  /** The name of the nearest seeker, if one is closer to the own figure than this. */
  nearestSeeker(within: number): string | undefined {
    const place = this.own?.shown()
    if (!place) {
      return undefined
    }
    return this.known()
      .filter(({ seeks }) => seeks)
      .map(({ nickname, x, y }) => ({ nickname, far: Math.hypot(x - place.x, y - place.y) }))
      .filter(({ far }) => far < within)
      .sort((one, other) => one.far - other.far)[0]?.nickname
  }

  things(): Thing[] {
    return this.view.phase === 'seeking' && !this.view.ofTheHiders
      ? (this.litThings ?? this.view.things)
      : this.view.things
  }

  rustles(): WorldPlace[] {
    return this.rustling.filter(({ at }) => this.now() - at < 600).map(({ place }) => place)
  }

  isDark() {
    return this.view.phase === 'seeking'
  }

  isInsider() {
    return this.view.ofTheHiders
  }

  edge() {
    return this.view.edge
  }

  private known(): HideAndSeekFigure[] {
    if (!this.isPlayed()) {
      return this.view.figures
    }
    const lit = this.hasLit ? this.lit.shown(this.now()) : this.view.figures
    if (!this.view.ofTheHiders) {
      return this.view.phase === 'seeking' ? lit : []
    }
    const hidden = this.hasHidden ? this.hidden.shown(this.now()) : this.view.figures
    return [...lit.filter(({ seeks }) => seeks), ...hidden.filter(({ seeks }) => !seeks)]
  }

  private isPlayed() {
    return this.view.phase === 'hiding' || this.view.phase === 'seeking'
  }

  private walksNow() {
    const mine = this.mineIn(this.view.figures)
    return this.mayWalk && this.isPlayed() && mine !== undefined && !mine.found
  }

  private mineIn(figures: HideAndSeekFigure[]) {
    const { me } = this.view
    return me === null ? undefined : figures.find(({ nickname }) => nickname === me)
  }

  private ownFigureIs(mine: HideAndSeekFigure) {
    if (!this.own) {
      this.own = new OwnWalk({ ...WORLD, edge: this.view.edge }, mine, ({ step, x, y }) =>
        this.send(`walk ${this.view.half} ${step} ${clamped(x)} ${clamped(y)}`),
      )
    }
    this.own.serverSays(mine, mine.step)
    if (!mine.seeks && this.now() - this.dressedAt > COSTUME_ANSWER_MILLIS) {
      this.costume = mine.costume
    }
  }

  private beginHalf() {
    this.lit = new OtherWalks(nicknameOf)
    this.hidden = new OtherWalks(nicknameOf)
    this.hasLit = false
    this.hasHidden = false
    this.litThings = null
    this.own = null
    this.costume = null
    this.dressedAt = -Infinity
    this.rustling = []
    const mine = this.mineIn(this.view.figures)
    if (mine) {
      this.ownFigureIs(mine)
    }
  }
}

function clamped(speed: number) {
  return Math.round(Math.max(-FULL_SPEED, Math.min(FULL_SPEED, speed)))
}
