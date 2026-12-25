import Phaser from 'phaser'
import type { Sock } from '@/generated/messages'
import { attackerColour, numberOf } from '@/looks/alienAlarm/palette'
import type { Paint } from '@/looks/hideAndSeekWorld/propArt'
import { SOCKS, SOCK_HUNT_PALETTE as P, WANTED_BY } from '@/looks/sockHunt/palette'
import {
  CAT as CAT_PICTURE,
  CROSSHAIR,
  PEG,
  SOCK,
  drawCat,
  drawCrosshair,
  drawSock,
  type SockLook,
  type SockPose,
} from '@/looks/sockHunt/sockArt'
import { BASKET, LINES, drawBasket, drawYard, lineAt } from '@/looks/sockHunt/yardArt'
import { liftedNames } from '@/rounds/moving/names'
import { drawnTogether, spreadIn, spreadOut } from '@/rounds/moving/spread'
import {
  paintTexture,
  phaserPicture,
  pictureGraphics,
  pictureWriting,
} from '@/rounds/moving/phaserPicture'
import type { HuntWatch, Landed, Thrown } from './HuntWatch'
import { CAT, SCALE, YARD, closeUp, placeOf, wholeYard, type Part, type Point } from './yard'

const FLAP_MILLIS = 130
const PEG_MILLIS = 160
const FALL_MILLIS = 700
const NOTE_MILLIS = 900
const EASE_MILLIS = 90
const LEAST_TEXT = 13
const HANGING_IN_A_LINE = 21

const CAT_DEPTH = 5
const SOCK_DEPTH = 10
const FRONT_DEPTH = 100
const CROSSHAIR_DEPTH = 200
const TEXT_DEPTH = 300

export type HuntGame = {
  /** Where a place of the element is in the yard. */
  pointAt: (x: number, y: number) => Point
  /** Moves the part of the yard that a close-up shows, together with the crosshair. */
  lookAround: (byX: number, byY: number) => void
  stop: () => void
}

type Crosshair = { image: Phaser.GameObjects.Image; name?: Phaser.GameObjects.Text }
type Falling = { image: Phaser.GameObjects.Image; at: number; from: Point }
type Note = { text: Phaser.GameObjects.Text; at: number; from: Point }

class HuntScene extends Phaser.Scene {
  private readonly socks = new Map<number, Phaser.GameObjects.Image>()
  private readonly crosshairs = new Map<string, Crosshair>()
  private spread = 1
  private yard!: Phaser.GameObjects.Image
  private basket!: Phaser.GameObjects.Image
  private cat!: Phaser.GameObjects.Image
  private front!: Phaser.GameObjects.Graphics
  private pegs: (Thrown & { at: number })[] = []
  private readonly pegImages: Phaser.GameObjects.Image[] = []
  private landing: (Landed & { at: number })[] = []
  private falling: Falling[] = []
  private notes: Note[] = []
  private readonly washing: { image: Phaser.GameObjects.Image; x: number }[] = []
  private middle: Point
  private lastPictureAt = performance.now()

  constructor(
    private readonly watch: HuntWatch,
    private readonly isCloseUp: boolean,
    private readonly onReady: () => void,
  ) {
    super('sockHunt')
    this.middle = { ...watch.myAim() }
  }

  create() {
    this.around('asleep', CAT_PICTURE, (paint) => drawCat(paint, false))
    this.around('awake', CAT_PICTURE, (paint) => drawCat(paint, true))
    this.texture('basket', BASKET, (paint) =>
      drawBasket((x, y, ...rest) => paint(x + BASKET.width / 2, y, ...rest)),
    )
    this.texture('peg', PEG, (paint) =>
      PEG.draw((x, y, ...rest) => paint(x + PEG.width / 2, y + PEG.height, ...rest), '', 0),
    )
    this.yard = this.add.image(YARD.width / 2, 0, this.yardTexture()).setOrigin(0.5, 0)
    this.cat = this.add.image(CAT.x, CAT.y, 'asleep').setDepth(CAT_DEPTH)
    this.basket = this.add
      .image(CAT.x, CAT.y + 6, 'basket')
      .setOrigin(0.5, 0)
      .setDepth(CAT_DEPTH + 1)
    this.front = pictureGraphics(this).setDepth(FRONT_DEPTH)
    this.onReady()
  }

  update() {
    const now = performance.now()
    const millis = Math.min(100, now - this.lastPictureAt)
    this.lastPictureAt = now
    this.watch.advance(millis)
    this.arrange()
    this.front.clear()
    this.cat.setTexture(this.watch.isCatAwake() ? 'awake' : 'asleep')
    this.showSocks()
    this.showPegs(now)
    this.showLanded(now)
    this.showFalling(now)
    this.showNotes(now)
    this.showCrosshairs(millis)
    this.showWashing()
    this.showOutside()
  }

  private isPartOnly() {
    return this.isCloseUp && this.watch.me() !== null
  }

  /** From left to right in the spread yard; from top to bottom it is as in the rules. */
  private across(x: number) {
    return spreadOut(x, this.spread, YARD)
  }

  /** The place in the rules for one in the spread yard. */
  ruled({ x, y }: Point): Point {
    return { x: drawnTogether(x, this.spread, YARD), y }
  }

  private isEmpty() {
    return this.watch.phase() === 'result' || this.watch.phase() === 'over'
  }

  private yardTexture() {
    const { spread } = this
    const empty = this.isEmpty()
    const name = `yard ${spread} ${empty}`
    this.texture(name, { width: Math.round(YARD.width * spread), height: YARD.height }, (paint) =>
      drawYard(paint, empty, spread),
    )
    return name
  }

  private spreadTo(spread: number) {
    if (spread !== this.spread) {
      this.spread = spread
      this.cat.setX(this.across(CAT.x))
      this.basket.setX(this.across(CAT.x))
      this.washing.forEach(({ image, x }) => image.setX(this.across(x)))
    }
    const before = this.yard.texture.key
    const name = this.yardTexture()
    if (name !== before) {
      this.yard.setTexture(name)
      this.textures.remove(before)
    }
  }

  part(): Part {
    const { width, height } = this.scale
    return this.isPartOnly()
      ? closeUp({ width, height }, this.middle)
      : wholeYard({ width, height })
  }

  arrange() {
    this.followAim()
    const { left, top, scale } = this.part()
    const { width, height } = this.scale
    this.spreadTo(this.isPartOnly() ? 1 : spreadIn({ width, height }, YARD))
    this.cameras.main
      .setViewport(0, 0, width, height)
      .setZoom(scale)
      .centerOn(left + width / scale / 2, top + height / scale / 2)
  }

  lookAround(byX: number, byY: number) {
    const { left, top, scale } = this.part()
    const { width, height } = this.scale
    const shown = { x: left + width / scale / 2, y: top + height / scale / 2 }
    this.middle = { x: shown.x - byX / scale, y: shown.y - byY / scale }
    const after = this.part()
    const aim = this.watch.myAim()
    this.watch.aimAt({ x: aim.x + after.left - left, y: aim.y + after.top - top })
  }

  /** The close-up moves on when the crosshair comes near its edge. */
  private followAim() {
    if (!this.isCloseUp) {
      return
    }
    const { left, top, scale } = this.part()
    const aim = this.watch.myAim()
    const moved = (at: number, from: number, shown: number) => {
      const edge = shown * 0.36
      return Math.min(0, at - from - edge) + Math.max(0, at - from - shown + edge)
    }
    const width = this.scale.width / scale
    const height = this.scale.height / scale
    this.middle = {
      x: left + width / 2 + moved(aim.x, left, width),
      y: top + height / 2 + moved(aim.y, top, height),
    }
  }

  private texture(
    name: string,
    size: { width: number; height: number },
    draw: (paint: Paint) => void,
  ) {
    paintTexture(this, name, size, draw)
  }

  /** A texture of something drawn around its middle. */
  private around(
    name: string,
    size: { width: number; height: number },
    draw: (paint: Paint) => void,
  ) {
    this.texture(name, size, (paint) =>
      draw((x, y, ...rest) => paint(x + size.width / 2, y + size.height / 2, ...rest)),
    )
  }

  private sockTexture({ colour, dotted }: SockLook, pose: SockPose) {
    const name = `${colour} ${dotted} ${pose}`
    this.texture(name, SOCK, (paint) => drawSock(paint, { colour, dotted }, pose))
    return name
  }

  private text(content: string, colour: string, size = 16) {
    const density = globalThis.devicePixelRatio || 1
    const shown = size * (this.cameras.main.zoom / density)
    return this.add
      .text(0, 0, content, { ...pictureWriting(size), color: colour })
      .setResolution(4)
      .setStroke(P.textEdge, 4)
      .setOrigin(0.5)
      .setDepth(TEXT_DEPTH)
      .setScale(Math.max(1, LEAST_TEXT / shown))
  }

  private showSocks() {
    const flying = this.watch.flying()
    const time = this.watch.time()
    const shown = new Set(flying.map(({ id }) => id))
    for (const [id, image] of this.socks) {
      if (!shown.has(id)) {
        image.destroy()
        this.socks.delete(id)
      }
    }
    flying.forEach((sock, order) => {
      const flaps = Math.floor((time - sock.start) / FLAP_MILLIS) % 2 === 0
      const { x: ruled, y } = placeOf(sock, time)
      const x = this.across(ruled)
      const texture = this.sockTexture(sock, flaps ? 'up' : 'down')
      const image = this.socks.get(sock.id) ?? this.add.image(0, 0, texture)
      this.socks.set(sock.id, image)
      image
        .setTexture(texture)
        .setPosition(x, y)
        .setScale(SCALE[sock.distance])
        .setFlipX(sock.leftwards)
        .setDepth(SOCK_DEPTH + order)
      this.showWanted(sock, { x, y }, time)
    })
  }

  /** A blinking star in the colour of a team that needs this sock for a pair. */
  private showWanted(sock: Sock, { x, y }: Point, time: number) {
    const teams = this.watch.wantedBy(sock)
    const scale = SCALE[sock.distance]
    const size = 1 + (Math.floor(time / 200) % 2)
    teams.forEach((team, index) => {
      const middle = {
        x: x + (index - (teams.length - 1) / 2) * 12 * scale,
        y: y - 14 * scale,
      }
      this.front.fillStyle(numberOf(P.ink), 1)
      this.star(middle, scale, size + 1)
      this.front.fillStyle(numberOf(WANTED_BY[team]), 1)
      this.star(middle, scale, size)
    })
  }

  private star({ x, y }: Point, scale: number, size: number) {
    const long = (size + 2) * scale
    const thick = size * scale
    this.front.fillRect(x - long, y - thick / 2, long * 2, thick)
    this.front.fillRect(x - thick / 2, y - long, thick, long * 2)
  }

  /** The pegs fly up from the lower edge and get smaller on their way. */
  private showPegs(now: number) {
    this.pegs.push(...this.watch.takeThrown().map((peg) => ({ ...peg, at: now })))
    this.pegs = this.pegs.filter(({ at }) => now - at < PEG_MILLIS)
    while (this.pegImages.length < this.pegs.length) {
      this.pegImages.push(this.add.image(0, 0, 'peg').setDepth(FRONT_DEPTH + 1))
    }
    this.pegImages.forEach((image, index) => {
      const peg = this.pegs[index]
      image.setVisible(peg !== undefined)
      if (peg) {
        const part = (now - peg.at) / PEG_MILLIS
        const from = YARD.height + 10
        image
          .setPosition(this.across(peg.point.x), from + (peg.point.y - from) * part)
          .setScale(4 - 2.6 * part)
          .setRotation(part * Math.PI * 2)
      }
    })
  }

  /** What a throw did shows when its peg arrives. */
  private showLanded(now: number) {
    this.landing.push(...this.watch.takeLanded().map((landed) => ({ ...landed, at: now })))
    const due = this.landing.filter(({ at }) => now - at >= PEG_MILLIS)
    this.landing = this.landing.filter(({ at }) => now - at < PEG_MILLIS)
    for (const { sock: id, points, pair, time, x, y } of due) {
      if (id !== null) {
        const sock = this.watch.sock(id)
        const flown = placeOf(sock, time)
        const from = { x: this.across(flown.x), y: flown.y }
        const image = this.add
          .image(from.x, from.y, this.sockTexture(sock, 'caught'))
          .setScale(SCALE[sock.distance])
          .setFlipX(sock.leftwards)
          .setDepth(FRONT_DEPTH - 1)
        this.falling.push({ image, at: now, from })
      }
      if (points !== 0) {
        const content = points > 0 ? `${pair ? 'Paar! ' : ''}+${points}` : `−${-points}`
        const text = this.text(content, points > 0 ? P.gold : P.bad, pair ? 26 : 20)
        this.notes.push({ text, at: now, from: { x: this.across(x), y: y - 24 } })
      }
    }
  }

  private showFalling(now: number) {
    this.falling = this.falling.filter(({ image, at, from }) => {
      const part = (now - at) / FALL_MILLIS
      if (part >= 1) {
        image.destroy()
        return false
      }
      image
        .setPosition(from.x, from.y - 40 * part + 190 * part * part)
        .setAlpha(part < 0.6 ? 1 : (1 - part) / 0.4)
      return true
    })
  }

  private showNotes(now: number) {
    this.notes = this.notes.filter(({ text, at, from }) => {
      const part = (now - at) / NOTE_MILLIS
      if (part >= 1) {
        text.destroy()
        return false
      }
      const half = text.displayWidth / 2 + 4
      const x = this.inside(from.x, half)
      text
        .setPosition(x, Math.max(14, from.y - 18 * part))
        .setAlpha(part < 0.7 ? 1 : (1 - part) / 0.3)
      return true
    })
  }

  /** So far from both sides that something of this half width is seen as a whole. */
  private inside(x: number, half: number) {
    return Math.min(this.across(YARD.width) - half, Math.max(this.across(0) + half, x))
  }

  private showCrosshairs(millis: number) {
    const aims = ['ready', 'playing'].includes(this.watch.phase()) ? this.watch.crosshairs() : []
    for (const [nickname, { image, name }] of this.crosshairs) {
      if (!aims.some((aim) => aim.nickname === nickname)) {
        image.destroy()
        name?.destroy()
        this.crosshairs.delete(nickname)
      }
    }
    for (const { nickname, colour, mine, point: ruled } of aims) {
      const point = { x: this.across(ruled.x), y: ruled.y }
      const plain = attackerColour(colour)
      const shown = this.crosshairs.get(nickname)
      if (!shown) {
        this.around(`crosshair ${plain}`, { width: CROSSHAIR, height: CROSSHAIR }, (paint) =>
          drawCrosshair(paint, plain),
        )
        const image = this.add
          .image(point.x, point.y, `crosshair ${plain}`)
          .setDepth(CROSSHAIR_DEPTH + (mine ? 1 : 0))
          .setAlpha(this.watch.me() === null || mine ? 1 : 0.6)
        this.crosshairs.set(nickname, {
          image,
          name: mine ? undefined : this.text(nickname, plain, 14),
        })
        continue
      }
      const { image, name } = shown
      const part = mine ? 1 : Math.min(1, millis / EASE_MILLIS)
      image.setPosition(image.x + (point.x - image.x) * part, image.y + (point.y - image.y) * part)
      if (name) {
        const half = name.displayWidth / 2 + 2
        name.setPosition(
          this.inside(image.x, half),
          image.y > YARD.height - 30 ? image.y - 22 : image.y + 22,
        )
      }
    }
    this.spreadNames()
  }

  /** Names of players who aim at the same place go below each other, at the lower edge above. */
  private spreadNames() {
    const shown = [...this.crosshairs.values()]
    for (const down of [true, false]) {
      const names = shown.flatMap(({ image, name }) =>
        name && name.y > image.y === down ? [name] : [],
      )
      const side = down ? -1 : 1
      const lifts = liftedNames(
        names.map(({ x, y, displayWidth, displayHeight }) => ({
          x,
          y: y * side,
          width: displayWidth,
          height: displayHeight,
        })),
      )
      names.forEach((name, index) => name.setY(name.y - side * lifts[index]))
    }
  }

  /** In the end everything that was caught hangs on the lines. */
  private showWashing() {
    if (!this.isEmpty()) {
      return
    }
    const socks = this.watch.hanging()
    const all = Math.min(socks.length, HANGING_IN_A_LINE * LINES.length)
    for (let hung = this.washing.length; hung < all; hung += 1) {
      const line = LINES[Math.floor(hung / HANGING_IN_A_LINE)]
      const x = 100 + (hung % HANGING_IN_A_LINE) * 14
      const image = this.add
        .image(this.across(x), lineAt(line, x) + 10, this.sockTexture(socks[hung], 'caught'))
        .setDepth(1)
      this.washing.push({ image, x })
    }
  }

  /** In a close-up, small marks at the edge say where socks fly outside of it. */
  private showOutside() {
    if (!this.isPartOnly()) {
      return
    }
    const { left, top, scale } = this.part()
    const right = left + this.scale.width / scale
    const bottom = top + this.scale.height / scale
    const time = this.watch.time()
    for (const sock of this.watch.flying()) {
      const { x, y } = placeOf(sock, time)
      if (x < left || x > right || y < top || y > bottom) {
        const at = {
          x: Math.min(right - 7, Math.max(left + 7, x)),
          y: Math.min(bottom - 7, Math.max(top + 7, y)),
        }
        this.front.fillStyle(numberOf(P.ink), 1).fillRect(at.x - 5, at.y - 5, 10, 10)
        this.front
          .fillStyle(numberOf(SOCKS[sock.colour].plain), 1)
          .fillRect(at.x - 3.5, at.y - 3.5, 7, 7)
      }
    }
  }
}

/** Shows the yard in the element and keeps it as large as the element allows. */
export function startHunt(parent: HTMLElement, watch: HuntWatch, isCloseUp: boolean): HuntGame {
  const scene = new HuntScene(watch, isCloseUp, () => {
    fit()
    resized.observe(parent)
  })
  const { game, fit } = phaserPicture(parent, scene, P.sky, () => scene.arrange())
  const resized = new ResizeObserver(fit)
  const density = () => window.devicePixelRatio || 1
  return {
    pointAt: (x, y) => {
      const { left, top, scale } = scene.part()
      return scene.ruled({
        x: left + (x * density()) / scale,
        y: top + (y * density()) / scale,
      })
    },
    lookAround: (byX, byY) => scene.lookAround(byX * density(), byY * density()),
    stop: () => {
      resized.disconnect()
      game.destroy(true)
    },
  }
}
