import Phaser from 'phaser'
import type { RoomPlayer } from '@/connection/roomPlayers'
import type { SeenThrower } from '@/generated/messages'
import { numberOf } from '@/looks/alienAlarm/palette'
import type { Paint } from '@/looks/hideAndSeekWorld/propArt'
import { FIGURE, drawWalker } from '@/looks/hideAndSeekWorld/walkerArt'
import { drawMeadow } from '@/looks/snowballFight/fieldArt'
import { NAMES, SNOWBALL_FIGHT_PALETTE as P } from '@/looks/snowballFight/palette'
import {
  BALLOON,
  HEAP,
  ICE,
  SHADOW,
  WALL,
  drawBall,
  drawBalloon,
  drawHeap,
  drawIce,
  drawShadow,
  drawWall,
} from '@/looks/snowballFight/snowArt'
import { liftedNames } from '@/rounds/moving/names'
import {
  paintTexture,
  phaserPicture,
  pictureGraphics,
  pictureWriting,
} from '@/rounds/moving/phaserPicture'
import type { Ended, FightWatch } from './FightWatch'
import {
  FULL_WALL,
  LENGTH,
  PICTURE,
  SAFE_MILLIS,
  WIDTH,
  fallenFrom,
  formedSize,
  inPicture,
  placeOf,
  placeOfWalk,
  radiusOf,
  sizeOf,
  wholePicture,
  type Place,
  type Point,
} from './field'

const FIGURE_SCALE = 0.8
/** What of a figure is seen of somebody who ducks, from the head on. */
const DUCKED_ROWS = 30
/** From the middle of a figure to its name. */
const NAME_BESIDE = 15
const STEPS = [1, 0, 2, 0] as const
const STEP_MILLIS = 260
const NOTE_MILLIS = 1100
const BURST_MILLIS = 450
const CRUMBS = 8
const LEAST_TEXT = 13

const SHADOW_DEPTH = 1
const FRONT_DEPTH = 1000
const TEXT_DEPTH = 1100

export type FightGame = {
  /** A way on the element in pixels of the picture. */
  inPixels: (way: Point) => Point
  stop: () => void
}

type Figure = {
  image: Phaser.GameObjects.Image
  heap: Phaser.GameObjects.Image
  ice: Phaser.GameObjects.Image
  growing: Phaser.GameObjects.Image
  name: Phaser.GameObjects.Text
}
type Ball = { image: Phaser.GameObjects.Image; shadow: Phaser.GameObjects.Image }
type Falling = { image: Phaser.GameObjects.Image; at: number; from: Place }
type Burst = { at: number; from: Point; size: number }
type Note = { text: Phaser.GameObjects.Text; at: number; from: Point }

class FightScene extends Phaser.Scene {
  private readonly figures = new Map<string, Figure>()
  private readonly balls = new Map<number, Ball>()
  private readonly walls = new Map<number, Phaser.GameObjects.Image>()
  private balloon!: Phaser.GameObjects.Image
  private balloonShadow!: Phaser.GameObjects.Image
  private front!: Phaser.GameObjects.Graphics
  private falling: Falling[] = []
  private bursts: Burst[] = []
  private notes: Note[] = []

  constructor(
    private readonly watch: FightWatch,
    private readonly players: () => ReadonlyMap<string, RoomPlayer>,
    private readonly onReady: () => void,
  ) {
    super('snowballFight')
  }

  create() {
    const { x: left, y: top } = inPicture({ x: 0, z: 0, height: 0 })
    const { x: right, y: bottom } = inPicture({ x: LENGTH, z: WIDTH, height: 0 })
    paintTexture(this, 'meadow', PICTURE, (paint) =>
      drawMeadow(paint, { left, top, right, bottom }),
    )
    paintTexture(this, 'heap', HEAP, drawHeap)
    paintTexture(this, 'ice', ICE, drawIce)
    paintTexture(this, 'shadow', SHADOW, drawShadow)
    paintTexture(this, 'balloon', BALLOON, drawBalloon)
    this.add.image(0, 0, 'meadow').setOrigin(0)
    this.balloonShadow = this.add.image(0, 0, 'shadow').setDepth(SHADOW_DEPTH)
    this.balloon = this.add.image(0, 0, 'balloon').setOrigin(0.5, 1 - 14 / BALLOON.height)
    this.front = pictureGraphics(this).setDepth(FRONT_DEPTH)
    this.onReady()
  }

  update() {
    const now = performance.now()
    this.watch.advance()
    this.front.clear()
    this.showWalls()
    this.showFigures()
    this.showBalls()
    this.showBalloon()
    this.watch.takeEnds().forEach((ended) => this.showEnd(ended, now))
    this.showFalling(now)
    this.showBursts(now)
    this.showNotes(now)
    this.showAim()
  }

  arrange() {
    const { width, height } = this.scale
    const { left, top, scale } = wholePicture({ width, height })
    this.cameras.main
      .setViewport(0, 0, width, height)
      .setZoom(scale)
      .centerOn(left + width / scale / 2, top + height / scale / 2)
  }

  private ballTexture(size: number, giant = false) {
    const radius = radiusOf(size)
    const around = radius + 1
    const name = `ball ${size} ${giant}`
    return paintTexture(this, name, { width: around * 2, height: around * 2 }, (paint) =>
      drawBall(moved(paint, around, around), radius, giant),
    )
  }

  private text(content: string, colour: string, size = 16) {
    const density = globalThis.devicePixelRatio || 1
    const shown = size * (this.cameras.main.zoom / density)
    return this.add
      .text(0, 0, content, { ...pictureWriting(size), color: colour })
      .setResolution(4)
      .setStroke(P.textEdge, 4)
      .setOrigin(0.5, 1)
      .setDepth(TEXT_DEPTH)
      .setScale(Math.max(1, LEAST_TEXT / shown))
  }

  private showWalls() {
    for (const { id, x, z, left } of this.watch.walls()) {
      const part = Math.ceil((left / FULL_WALL) * 3) as 0 | 1 | 2 | 3
      const texture = paintTexture(this, `wall ${part}`, WALL, (paint) => drawWall(paint, part))
      const middle = inPicture({ x, z, height: 0 })
      const image = this.walls.get(id) ?? this.add.image(0, 0, texture).setOrigin(0.5, 1)
      this.walls.set(id, image)
      image
        .setTexture(texture)
        .setPosition(middle.x, middle.y + 12)
        .setDepth(middle.y)
    }
  }

  private figureTexture({ nickname, team }: SeenThrower, picture: 0 | 1 | 2) {
    const player = this.players().get(nickname)
    if (!player) {
      return paintTexture(this, `plain ${team}`, FIGURE, (paint) => {
        paint(8, 2, 16, 16, P.ink)
        paint(10, 4, 12, 12, NAMES[team])
        paint(6, 18, 20, 26, P.ink)
        paint(8, 20, 16, 22, NAMES[team])
      })
    }
    return paintTexture(this, `${nickname} ${picture}`, FIGURE, (paint) =>
      drawWalker(paint, player, picture),
    )
  }

  private newFigure(thrower: SeenThrower): Figure {
    const mine = thrower.nickname === this.watch.me()
    return {
      image: this.add.image(0, 0, this.figureTexture(thrower, 0)).setOrigin(0.5, 1),
      heap: this.add.image(0, 0, 'heap').setOrigin(0.5, 1),
      ice: this.add.image(0, 0, 'ice').setOrigin(0.5, 1).setScale(FIGURE_SCALE),
      growing: this.add.image(0, 0, this.ballTexture(1)),
      name: this.text(thrower.nickname, mine ? P.gold : NAMES[thrower.team], 14),
    }
  }

  private showFigures() {
    const throwers = this.watch.allThrowers()
    for (const [nickname, figure] of this.figures) {
      if (!throwers.some((thrower) => thrower.nickname === nickname)) {
        Object.values(figure).forEach((part) => part.destroy())
        this.figures.delete(nickname)
      }
    }
    throwers.forEach((thrower) => this.showFigure(thrower))
    this.spreadNames()
  }

  private showFigure(thrower: SeenThrower) {
    const { nickname, walk, duckedAt, frozenUntil } = thrower
    const figure = this.figures.get(nickname) ?? this.newFigure(thrower)
    this.figures.set(nickname, figure)
    const time = this.watch.time()
    const place = placeOfWalk(walk, Math.max(0, time))
    const { x, y } = inPicture(place)
    const ducked = duckedAt !== null
    const walks = !ducked && (walk.speedX !== 0 || walk.speedZ !== 0) && this.watch.isPlayed()
    const step = walks ? STEPS[Math.floor(time / STEP_MILLIS) % STEPS.length] : 0
    const frozen = this.watch.isFrozen(thrower)
    const safe = frozenUntil > 0 && !frozen && time < frozenUntil + SAFE_MILLIS
    figure.image
      .setTexture(this.figureTexture(thrower, step))
      .setScale(FIGURE_SCALE)
      .setPosition(x, y + (ducked ? (FIGURE.height - DUCKED_ROWS) * FIGURE_SCALE : 0))
      .setDepth(y)
      .setAlpha(safe && Math.floor(time / 120) % 2 === 0 ? 0.45 : 1)
    figure.image.setCrop(0, 0, FIGURE.width, ducked ? DUCKED_ROWS : FIGURE.height)
    figure.heap
      .setPosition(x, y + 3)
      .setDepth(y + 0.1)
      .setVisible(ducked)
    figure.ice
      .setPosition(x, y + 1)
      .setDepth(y + 0.2)
      .setVisible(frozen)
    const size = ducked && thrower.balls.length < 3 ? formedSize(duckedAt, time) : 0
    figure.growing.setVisible(size > 0)
    if (size > 0) {
      figure.growing
        .setTexture(this.ballTexture(size))
        .setPosition(x + (walk.leftSide ? 16 : -16), y - radiusOf(size))
        .setDepth(y + 0.3)
    }
    // Beside the figure, away from the other team, where it hides nobody who stands behind.
    const half = figure.name.displayWidth / 2
    const beside = x + (walk.leftSide ? -1 : 1) * (half + NAME_BESIDE)
    figure.name.setPosition(Math.min(PICTURE.width - half, Math.max(half, beside)), y - 2)
  }

  private spreadNames() {
    const names = [...this.figures.values()].map(({ name }) => name)
    const lifts = liftedNames(
      names.map(({ x, y, displayWidth, displayHeight }) => ({
        x,
        y,
        width: displayWidth,
        height: displayHeight * 0.7,
      })),
    )
    names.forEach((name, index) => name.setY(name.y - lifts[index]))
  }

  private showBalls() {
    const shown = this.watch.shownBalls()
    const ids = new Set(shown.map(({ id }) => id))
    for (const [id, { image, shadow }] of this.balls) {
      if (!ids.has(id)) {
        image.destroy()
        shadow.destroy()
        this.balls.delete(id)
      }
    }
    for (const ball of shown) {
      const parts = this.balls.get(ball.id) ?? {
        image: this.add.image(0, 0, this.ballTexture(sizeOf(ball.kind), ball.kind === 'GIANT')),
        shadow: this.add.image(0, 0, 'shadow').setDepth(SHADOW_DEPTH),
      }
      this.balls.set(ball.id, parts)
      const place = placeOf(ball, this.watch.shownTime())
      const ground = inPicture({ ...place, height: 0 })
      const { x, y } = inPicture(place)
      parts.image.setPosition(x, y).setDepth(ground.y + 0.5)
      parts.shadow
        .setPosition(ground.x, ground.y)
        .setScale((radiusOf(sizeOf(ball.kind)) * 2) / SHADOW.width)
        .setAlpha(0.6)
    }
  }

  private showBalloon() {
    const place = this.watch.balloon()
    this.balloon.setVisible(place !== undefined)
    this.balloonShadow.setVisible(place !== undefined)
    if (place) {
      const { x, y } = inPicture(place)
      const ground = inPicture({ ...place, height: 0 })
      this.balloon.setPosition(x, y).setDepth(ground.y)
      this.balloonShadow.setPosition(ground.x, ground.y).setScale(1.5)
    }
  }

  private showEnd({ end, x, z, height, points, thrown }: Ended, now: number) {
    const size = sizeOf(thrown.kind)
    const place = { x, z, height: Math.max(0, height) }
    if (end === 'FELL_APART') {
      // The pieces drop straight down from where the ball fell apart.
      for (let piece = 0; piece < 3 + size; piece += 1) {
        const image = this.add
          .image(0, 0, this.ballTexture(0))
          .setScale(0.6 + (piece % 3) * 0.25)
          .setDepth(FRONT_DEPTH - 1)
        const beside = ((piece * 7) % 5) - 2
        this.falling.push({
          image,
          at: now - piece * 12,
          from: { ...place, x: x + (beside * size) / 60, z: z + ((piece % 3) - 1) / 8 },
        })
      }
      return
    }
    const from = inPicture(place)
    this.bursts.push({ at: now, from, size })
    if (points > 0) {
      const mine = thrown.nickname === this.watch.me()
      const text = this.text(`+${points}`, mine ? P.gold : NAMES[thrown.team], 16 + size * 2)
      this.notes.push({ text, at: now, from: { x: from.x, y: from.y - 12 } })
    } else if (end === 'BALLOON') {
      const text = this.text('Riesenball!', P.gold, 20)
      this.notes.push({ text, at: now, from })
    }
  }

  private showFalling(now: number) {
    this.falling = this.falling.filter(({ image, at, from }) => {
      const height = fallenFrom(from.height, now - at)
      const { x, y } = inPicture({ ...from, height })
      image.setPosition(x, y)
      if (height > 0) {
        return true
      }
      image.destroy()
      this.bursts.push({ at: now, from: { x, y }, size: 0 })
      return false
    })
  }

  private showBursts(now: number) {
    this.bursts = this.bursts.filter(({ at, from, size }) => {
      const part = (now - at) / BURST_MILLIS
      if (part >= 1) {
        return false
      }
      const far = (6 + size * 4) * part
      const crumb = Math.max(1, (2 + size / 2) * (1 - part))
      this.front.fillStyle(numberOf(P.white), 1)
      for (let index = 0; index < CRUMBS; index += 1) {
        const angle = (index / CRUMBS) * Math.PI * 2 + size
        this.front.fillRect(
          from.x + Math.cos(angle) * far - crumb / 2,
          from.y + Math.sin(angle) * far * 0.7 + 10 * part * part - crumb / 2,
          crumb,
          crumb,
        )
      }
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
      text
        .setPosition(
          Math.min(PICTURE.width - half, Math.max(half, from.x)),
          Math.max(20, from.y - 22 * part),
        )
        .setAlpha(part < 0.7 ? 1 : (1 - part) / 0.3)
      return true
    })
  }

  /** Dots along the first part of the throw that is being aimed. */
  private showAim() {
    this.watch.preview().forEach((place, index) => {
      const { x, y } = inPicture(place)
      const size = 5 - index * 0.35
      this.front.fillStyle(numberOf(P.ink), 1)
      this.front.fillRect(x - size / 2 - 1, y - size / 2 - 1, size + 2, size + 2)
      this.front.fillStyle(numberOf(P.aim), 1)
      this.front.fillRect(x - size / 2, y - size / 2, size, size)
    })
  }
}

function moved(paint: Paint, byX: number, byY: number): Paint {
  return (x, y, ...rest) => paint(x + byX, y + byY, ...rest)
}

/** Shows the field in the element and keeps it as large as the element allows. */
export function startFight(
  parent: HTMLElement,
  watch: FightWatch,
  players: () => ReadonlyMap<string, RoomPlayer>,
): FightGame {
  const scene = new FightScene(watch, players, () => {
    fit()
    resized.observe(parent)
  })
  const { game, fit } = phaserPicture(parent, scene, P.sky, () => scene.arrange())
  const resized = new ResizeObserver(fit)
  return {
    inPixels: ({ x, y }) => {
      const { scale } = wholePicture({ width: parent.clientWidth, height: parent.clientHeight })
      return { x: x / scale, y: y / scale }
    },
    stop: () => {
      resized.disconnect()
      game.destroy(true)
    },
  }
}
