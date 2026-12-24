import type {
  MuseumCamera,
  MuseumFigure,
  MuseumNightEffectUnion,
  MuseumNightView,
} from '@/generated/messages'
import type { RoundEffect } from '@/rounds/roundTypes'
import { OtherWalks } from '@/rounds/moving/otherWalks'
import { OwnWalk } from '@/rounds/moving/ownWalk'
import { FULL_SPEED } from '@/rounds/moving/steps'
import type { Point } from '@/rounds/moving/worldMap'
import { cameraLight, reaches, torchLight, type Light } from './light'
import { FLOOR, MUSEUM, PACE_OF_A_GUARD, PICTURE_REACH, paceOfASneaker } from './museum'

const STILL: Point = { x: 0, y: 0 }
const nicknameOf = ({ nickname }: MuseumFigure) => nickname

export type Send = (command: string) => void

/**
 * Everything this device knows about the museum at a moment: the last view, the movements since
 * then and the own steps that are ahead of the server. It holds nobody the server did not send.
 */
export class MuseumWatch {
  private seen = new OtherWalks(nicknameOf)
  private sneaking = new OtherWalks(nicknameOf)
  private latestSeen: MuseumFigure[] | null = null
  private latestSneaking: MuseumFigure[] | null = null
  private turned: MuseumCamera[] | null = null
  private own: OwnWalk | null = null
  private mayWalk = false

  constructor(
    private view: MuseumNightView,
    private readonly send: Send = () => {},
    private readonly now = () => performance.now(),
  ) {
    this.begin()
  }

  viewSays(view: MuseumNightView) {
    const before = this.view
    this.view = view
    this.turned = null
    if (view.half !== before.half || view.phase !== before.phase) {
      this.begin()
      return
    }
    this.ownFigureIs(this.mineIn(view.figures))
  }

  movementSays(movement: RoundEffect) {
    const said = movement as MuseumNightEffectUnion
    if (said.type === 'museumSeen') {
      this.seen.serverSays(said.time, said.figures, this.now())
      this.latestSeen = said.figures
      this.turned = said.cameras
    } else if (said.type === 'sneakersMoved') {
      this.sneaking.serverSays(said.time, said.figures, this.now())
      this.latestSneaking = said.figures
    } else {
      return
    }
    this.ownFigureIs(this.mineIn(said.figures))
  }

  /** Whether the own figure may walk, which it may not while the evening is paused. */
  letWalk(mayWalk: boolean) {
    this.mayWalk = mayWalk
  }

  /** Moves the own figure on by the time since the last picture. */
  advance(millis: number, direction: Point) {
    const mine = this.mine()
    if (mine) {
      this.own?.advance(
        millis,
        this.walksNow() ? direction : STILL,
        mine.guards ? PACE_OF_A_GUARD : paceOfASneaker(mine.carries),
      )
    }
  }

  corrected() {
    return this.own?.corrected ?? 0
  }

  /** The figures to draw, the own one where it is on this device. */
  figures(direction: Point = STILL): MuseumFigure[] {
    return this.known().map((figure) => {
      if (figure.nickname !== this.view.me || !this.own || !this.isPlaying()) {
        return figure
      }
      const walks = this.walksNow() && (direction.x !== 0 || direction.y !== 0)
      return {
        ...figure,
        ...this.own.shown(),
        ...(walks && { lookX: direction.x, lookY: direction.y }),
      }
    })
  }

  /** The newest that is known about the own figure, at its place on this device. */
  mine(): MuseumFigure | undefined {
    const mine =
      this.mineIn(this.latestSneaking ?? []) ??
      this.mineIn(this.latestSeen ?? []) ??
      this.mineIn(this.view.figures)
    return mine && { ...mine, ...(this.isPlaying() ? this.own?.shown() : undefined) }
  }

  /** Whether a picture hangs within reach of the own figure. */
  isAtAPicture() {
    const mine = this.mine()
    return (
      mine !== undefined &&
      this.view.places.some((place) => {
        const { x, y } = MUSEUM.places[place]
        return (
          !this.view.empty.includes(place) && Math.hypot(mine.x - x, mine.y - y) <= PICTURE_REACH
        )
      })
    )
  }

  cameras(): MuseumCamera[] {
    return this.turned ?? this.view.cameras
  }

  ownCamera(): MuseumCamera | undefined {
    const { me } = this.view
    return me === null ? undefined : this.view.cameras.find(({ by }) => by === me)
  }

  /** The name of a sneaker in the picture of the own camera. */
  inTheOwnPicture(): string | undefined {
    const number = this.ownCamera()?.number
    const camera = this.cameras().find((each) => each.number === number)
    if (!camera || this.view.dark) {
      return undefined
    }
    const light = this.lightOf(camera)
    return this.known().find(({ guards, x, y }) => !guards && reaches(light, x, y))?.nickname
  }

  /** The light of the cameras, unless the power is cut, where they look at the moment. */
  lightOf({ number, angle }: MuseumCamera): Light {
    return cameraLight(MUSEUM.cameras[number], (angle * Math.PI) / 180)
  }

  torchOf({ x, y }: Point, angle: number): Light {
    return torchLight({ x, y }, angle, this.known().filter(({ guards }) => guards).length)
  }

  hasPower() {
    return !this.view.dark
  }

  /** At night there is light only where a camera or a torch is, afterwards everywhere. */
  isNight() {
    return this.view.phase === 'ready' || this.isPlaying()
  }

  isSneaking() {
    return this.view.role === 'SNEAKER'
  }

  /** The places with a picture as far as this device knows, and the empty ones. */
  places() {
    return { all: this.view.places, empty: this.view.empty }
  }

  private known(): MuseumFigure[] {
    if (!this.isPlaying()) {
      return this.view.figures
    }
    const seen = this.latestSeen ? this.seen.shown(this.now()) : this.view.figures
    if (!this.isSneaking()) {
      return seen
    }
    const sneaking = this.latestSneaking ? this.sneaking.shown(this.now()) : this.view.figures
    return [...seen.filter(({ guards }) => guards), ...sneaking.filter(({ guards }) => !guards)]
  }

  private isPlaying() {
    return this.view.phase === 'playing'
  }

  private walksNow() {
    const mine = this.mine()
    return this.mayWalk && this.isPlaying() && mine !== undefined && !mine.out
  }

  private mineIn(figures: MuseumFigure[]) {
    const { me } = this.view
    return me === null ? undefined : figures.find(({ nickname }) => nickname === me)
  }

  private ownFigureIs(mine: MuseumFigure | undefined) {
    if (!mine) {
      return
    }
    // Who was caught starts again somewhere else, and steps on their way there count no more.
    if (!this.own || mine.out) {
      this.own = new OwnWalk(FLOOR, mine, ({ step, x, y }) =>
        this.send(`walk ${this.view.half} ${step} ${clamped(x)} ${clamped(y)}`),
      )
    }
    this.own.serverSays(mine, mine.step)
  }

  private begin() {
    this.seen = new OtherWalks(nicknameOf)
    this.sneaking = new OtherWalks(nicknameOf)
    this.latestSeen = null
    this.latestSneaking = null
    this.own = null
    this.ownFigureIs(this.mineIn(this.view.figures))
  }
}

function clamped(speed: number) {
  return Math.round(Math.max(-FULL_SPEED, Math.min(FULL_SPEED, speed)))
}
