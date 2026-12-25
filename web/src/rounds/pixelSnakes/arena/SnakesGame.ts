import Phaser from 'phaser'
import { PIXEL_SNAKES_PALETTE as P, snakeColour } from '@/looks/pixelSnakesPalette'
import { softPictures } from '@/looks/softPixels'
import { phaserPicture, pictureWriting } from '@/rounds/moving/phaserPicture'
import { edgeArrow } from './edgeArrow'
import { TICKS_PER_LENGTH, WIDTH, type Point } from './moves'
import type { Direction, ShownSnake, SnakesWatch } from './SnakesWatch'

/**
 * The view of a player covers as much of the arena as a square with sides of this length: more on
 * a large screen, where a unit is up to so many CSS pixels long.
 */
const LEAST_CLOSE_SIDE = 280
const MOST_PIXELS_PER_UNIT = 1.6
const WALL = 8

/** A tile of the floor has two by two fields. */
const FIELD = 28
const TILE_POINTS = 256

const HEAD = WIDTH + 3
const OUTLINE = 2.5
const OWN_FRAME = 6
const COIN = 10
const NAME_AWAY = 19
const LONGEST_NAME = 10
const CRASH_MILLIS = 600

// Sizes on the page in CSS pixels, however large the arena is shown.
const NAME_PIXELS = 15
const ARROW_PIXELS = 14
const ARROW_FROM_EDGE = 20
const ARROW_FROM_TOP = 52
const ARROW_NAME_AWAY = 24
/** Only the nearest have their names at the arrow, or the names would cover each other. */
const MOST_ARROW_NAMES = 4
/** The arrow to a snake at the other end of the arena is so much smaller. */
const LEAST_ARROW = 0.75

const ON_THE_FLOOR = 1
const ARROWS = 3
const NAMES = 4

export type SnakesGame = { stop: () => void }

type Shade = { body: number; stripe: number }

class SnakesScene extends Phaser.Scene {
  private readonly soft = softPictures()
  private readonly names = new Map<string, Phaser.GameObjects.Text>()
  private readonly shades = new Map<string, Shade>()
  private readonly dots: Phaser.GameObjects.Image[] = []
  private used = 0
  private arrows!: Phaser.GameObjects.Graphics
  private middle: Point | null = null

  constructor(
    private readonly watch: SnakesWatch,
    private readonly close: boolean,
    private readonly direction: Direction | undefined,
    private readonly onReady: () => void,
  ) {
    super('snakes')
  }

  create() {
    const { width, height } = this.watch.arena()
    this.paintDot()
    this.paintFloor()
    this.add
      .tileSprite(0, 0, width, height, 'floor')
      .setOrigin(0)
      .setTileScale((2 * FIELD) / TILE_POINTS)
    this.arrows = this.add.graphics().setDepth(ARROWS)
    this.onReady()
  }

  /** What everything is put together from: a square, or a circle where the look is round. */
  private paintDot() {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 64
    const context = canvas.getContext('2d')!
    context.fillStyle = P.ownFrame
    if (this.soft) {
      context.arc(32, 32, 31, 0, 2 * Math.PI)
      context.fill()
    } else {
      context.fillRect(0, 0, 64, 64)
    }
    this.textures.addCanvas('dot', canvas)
  }

  private paintFloor() {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = TILE_POINTS
    const context = canvas.getContext('2d')!
    context.fillStyle = P.floor
    context.fillRect(0, 0, TILE_POINTS, TILE_POINTS)
    context.fillStyle = P.floorAlternate
    const half = TILE_POINTS / 2
    for (const [x, y] of [
      [0, 0],
      [half, half],
    ]) {
      if (this.soft) {
        context.beginPath()
        context.roundRect(x, y, half, half, half / 5)
        context.fill()
      } else {
        context.fillRect(x, y, half, half)
      }
    }
    this.textures.addCanvas('floor', canvas)
  }

  arrange() {
    const camera = this.cameras.main
    const { width, height } = this.scale
    const arena = this.watch.arena()
    camera.setViewport(0, 0, width, height)
    const side = Math.sqrt(width * height)
    const density = globalThis.devicePixelRatio || 1
    camera.setZoom(
      this.close
        ? Math.min(side / LEAST_CLOSE_SIDE, density * MOST_PIXELS_PER_UNIT)
        : Math.min(width / (arena.width + 2 * WALL), height / (arena.height + 2 * WALL)),
    )
  }

  update() {
    if (this.direction) {
      this.watch.steer(this.direction())
    }
    const snakes = this.watch.snakes()
    this.look(snakes)
    this.used = 0
    for (const { x, y } of this.watch.coins(snakes)) {
      this.showCoin(x, y)
    }
    const now = performance.now()
    for (const { line, at } of this.watch.crashes(CRASH_MILLIS)) {
      const part = 1 - (now - at) / CRASH_MILLIS
      line.forEach((point, place) => {
        if (place % 2 === 0) {
          this.dot(point, WIDTH * (0.5 + part / 2), colourOf(P.crash), Math.max(0, part))
        }
      })
    }
    // The own snake lies on top, so that it never hides under another.
    const others = snakes.filter(({ mine }) => !mine)
    const mine = snakes.find((snake) => snake.mine)
    others.forEach((snake) => this.showSnake(snake))
    if (mine) {
      this.showSnake(mine)
    }
    for (let index = this.used; index < this.dots.length; index += 1) {
      this.dots[index].setVisible(false)
    }
    this.arrows.clear()
    this.showNames(snakes)
  }

  /** The camera stays on the own snake, but shows no more than needed of what is outside. */
  private look(snakes: ShownSnake[]) {
    const arena = this.watch.arena()
    const camera = this.cameras.main
    const mine = snakes.find((snake) => snake.mine)
    if (this.close && mine) {
      this.middle = mine.line[0]
    }
    const middle = this.close ? this.middle : null
    const along = (at: number | undefined, size: number, shown: number) => {
      const half = shown / camera.zoom / 2
      const least = half - WALL
      const most = size + WALL - half
      return at === undefined || least > most ? size / 2 : Math.min(most, Math.max(least, at))
    }
    camera.centerOn(
      along(middle?.x, arena.width, this.scale.width),
      along(middle?.y, arena.height, this.scale.height),
    )
    // The camera works out what it shows only when it draws, but this picture needs it now.
    camera.preRender()
  }

  private isSeen({ x, y }: Point, room: number) {
    const { left, right, top, bottom } = this.cameras.main.worldView
    return x > left - room && x < right + room && y > top - room && y < bottom + room
  }

  private dot(at: Point, size: number, colour: number, alpha = 1) {
    if (!this.isSeen(at, size)) {
      return
    }
    let image = this.dots[this.used]
    if (!image) {
      image = this.add.image(0, 0, 'dot').setDepth(ON_THE_FLOOR)
      this.dots.push(image)
    }
    this.used += 1
    image
      .setVisible(true)
      .setPosition(at.x, at.y)
      .setDisplaySize(size, size)
      .setTint(colour)
      .setAlpha(alpha)
  }

  private showCoin(x: number, y: number) {
    this.dot({ x, y: y + 1 }, COIN + 1, colourOf(P.coinShadow))
    this.dot({ x, y }, COIN, colourOf(P.coin))
    this.dot({ x: x - 2, y: y - 2 }, 3, colourOf(P.coinLight))
  }

  private shadeOf(name: string): Shade {
    let shade = this.shades.get(name)
    if (!shade) {
      const colour = Phaser.Display.Color.HexStringToColor(snakeColour(name))
      shade = { body: colour.color, stripe: colour.clone().darken(14).color }
      this.shades.set(name, shade)
    }
    return shade
  }

  private showSnake({ line, heading, colour, mine }: ShownSnake) {
    const { body, stripe } = this.shadeOf(colour)
    const [head] = line
    const ink = colourOf(P.eye)
    const layer = (more: number, tint: (place: number) => number, every: number) => {
      for (let place = line.length - 1; place >= 0; place -= 1) {
        if (place % every === 0 || place === line.length - 1) {
          this.dot(line[place], (place === 0 ? HEAD : WIDTH) + more, tint(place))
        }
      }
    }
    if (mine) {
      layer(OWN_FRAME, () => colourOf(P.ownFrame), 2)
    }
    layer(OUTLINE, () => ink, 2)
    layer(
      0,
      (place) => (Math.floor(place / TICKS_PER_LENGTH) % 2 === 1 ? stripe : body),
      this.soft ? 1 : 2,
    )
    for (const side of [-1, 1]) {
      const eye = {
        x: head.x + Math.cos(heading) * 2.6 - Math.sin(heading) * 3.6 * side,
        y: head.y + Math.sin(heading) * 2.6 + Math.cos(heading) * 3.6 * side,
      }
      this.dot(eye, 5, colourOf(P.ownFrame))
      this.dot({ x: eye.x + Math.cos(heading) * 1.1, y: eye.y + Math.sin(heading) * 1.1 }, 3, ink)
    }
  }

  /** So many units of the arena are as long as a CSS pixel of the page. */
  private pixel() {
    return (globalThis.devicePixelRatio || 1) / this.cameras.main.zoom
  }

  private showNames(snakes: ShownSnake[]) {
    const pixel = this.pixel()
    const { left, right, top, bottom } = this.cameras.main.worldView
    const edge = ARROW_FROM_EDGE * pixel
    const box = {
      left: left + edge,
      right: right - edge,
      top: top + ARROW_FROM_TOP * pixel,
      bottom: bottom - edge,
    }
    const { centerX, centerY } = this.cameras.main.worldView
    const far = ({ line: [head] }: ShownSnake) => Math.hypot(head.x - centerX, head.y - centerY)
    // The arrows to the nearest snakes come last and lie on top.
    const farFirst = [...snakes].sort((one, other) => far(other) - far(one))
    const away = this.close ? farFirst.filter(({ line }) => !this.isSeen(line[0], 0)) : []
    const named = away.slice(-MOST_ARROW_NAMES)
    const present = new Set(snakes.map(({ nickname }) => nickname))
    this.names.forEach((name, nickname) => name.setVisible(present.has(nickname)))
    for (const snake of farFirst) {
      const [head] = snake.line
      const name = this.nameOf(snake).setScale((NAME_PIXELS * pixel) / 16)
      const arrow = away.includes(snake) ? edgeArrow(box, head) : null
      if (arrow) {
        const near = 1 - far(snake) / this.watch.arena().width
        const size = ARROW_PIXELS * pixel * Math.max(LEAST_ARROW, near)
        this.showArrow(arrow, snakeColour(snake.colour), size, pixel)
        const inwards = ARROW_NAME_AWAY * pixel
        const x = arrow.x - Math.cos(arrow.angle) * (inwards + name.displayWidth / 2)
        const y = arrow.y - Math.sin(arrow.angle) * inwards
        name.setVisible(named.includes(snake)).setPosition(x, y)
      } else {
        const above = head.y - NAME_AWAY - name.displayHeight / 2
        const fits = above - name.displayHeight / 2 > top
        const half = name.displayWidth / 2
        name.setPosition(
          Math.min(right - half, Math.max(left + half, head.x)),
          fits ? above : head.y + NAME_AWAY + name.displayHeight / 2,
        )
      }
    }
  }

  private showArrow(at: Point & { angle: number }, colour: string, size: number, pixel: number) {
    const corners = [0, 2.4, -2.4].map((turn) => {
      const reach = turn === 0 ? size * 1.2 : size
      return {
        x: at.x + Math.cos(at.angle + turn) * reach,
        y: at.y + Math.sin(at.angle + turn) * reach,
      }
    })
    const [front, one, other] = corners
    for (const [rim, tint] of [
      [4 * pixel, colourOf(P.eye)],
      [pixel, colourOf(colour)],
    ]) {
      this.arrows.fillStyle(tint).lineStyle(2 * rim, tint)
      this.arrows.fillTriangle(front.x, front.y, one.x, one.y, other.x, other.y)
      this.arrows.strokeTriangle(front.x, front.y, one.x, one.y, other.x, other.y)
      if (this.soft) {
        corners.forEach(({ x, y }) => this.arrows.fillCircle(x, y, rim))
      }
    }
  }

  private nameOf({ nickname, colour, mine }: ShownSnake) {
    let name = this.names.get(nickname)
    if (!name) {
      const short =
        nickname.length > LONGEST_NAME ? `${nickname.slice(0, LONGEST_NAME - 1)}…` : nickname
      name = this.add
        .text(0, 0, mine ? 'Du' : short, {
          ...pictureWriting(),
          color: mine ? P.ownFrame : snakeColour(colour),
          backgroundColor: P.eye,
          padding: { left: 4, right: 4, top: 0, bottom: 1 },
        })
        .setResolution(4)
        .setOrigin(0.5)
        .setDepth(NAMES)
        .setAlpha(0.9)
      this.names.set(nickname, name)
    }
    return name
  }
}

function colourOf(hex: string) {
  return Phaser.Display.Color.HexStringToColor(hex).color
}

/**
 * Shows the arena in the element and always fills it, also when its size changes.
 *
 * @param close whether to show only the part around the own snake
 */
export function startSnakes(
  parent: HTMLElement,
  watch: SnakesWatch,
  close: boolean,
  direction?: Direction,
): SnakesGame {
  const scene = new SnakesScene(watch, close, direction, () => {
    fit()
    resized.observe(parent)
  })
  const { game, fit } = phaserPicture(parent, scene, P.wall, () => scene.arrange())
  const resized = new ResizeObserver(fit)
  return {
    stop: () => {
      resized.disconnect()
      game.destroy(true)
    },
  }
}
