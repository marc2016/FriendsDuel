import Phaser from 'phaser'
import { CELL, SHADES, brightness, type Torch } from './darkness'
import { drawGround } from './ground'
import type { Point, WalkerView, WorldMap } from './link'
import { OtherWalks } from './otherWalks'
import { OwnWalk } from './ownWalk'
import { PROP_ART, type Paint } from './propArt'
import { FIGURE, drawWalker } from './walkerArt'

const STEPS_OF_WALK = [1, 0, 2, 0] as const
const WALK_PICTURE_MILLIS = 110
const ABOVE_EVERYTHING = 10_000
const TORCH_HEIGHT = 20

type ShownWalker = {
  image: Phaser.GameObjects.Image
  angle: number
  at: Point
  walkedMillis: number
}

export type WorldControls = { direction: () => Point; night: () => boolean }

export type Measured = { picturesPerSecond: number; corrected: number; walkers: number }

function painter(context: CanvasRenderingContext2D, left = 0, top = 0): Paint {
  return (x, y, width, height, colour) => {
    context.fillStyle = colour
    context.fillRect(x + left, y + top, width, height)
  }
}

export class WorldScene extends Phaser.Scene {
  private readonly shown = new Map<number, ShownWalker>()
  private darkness!: Phaser.Textures.CanvasTexture
  private darkImage!: Phaser.GameObjects.Image

  constructor(
    private readonly map: WorldMap,
    private readonly you: number,
    private readonly own: OwnWalk,
    private readonly others: OtherWalks,
    private readonly controls: WorldControls,
    private readonly onReady: () => void,
  ) {
    super('world')
  }

  create() {
    this.texture('ground', this.map.width, this.map.height, (paint) => drawGround(paint, this.map))
    this.add.image(0, 0, 'ground').setOrigin(0).setDepth(-1)
    for (const { kind, color, x, y } of this.map.props) {
      const art = PROP_ART[kind]
      if (art) {
        const name = `${kind} ${color ?? ''}`
        this.texture(name, art.width, art.height, (paint) => art.draw(paint, color ?? '#ffffff'), {
          left: art.width / 2,
          top: art.height,
        })
        this.add.image(x, y, name).setOrigin(0.5, 1).setDepth(y)
      }
    }
    this.darkness = this.textures.createCanvas('darkness', 1, 1)!
    this.darkImage = this.add
      .image(0, 0, 'darkness')
      .setOrigin(0)
      .setScale(CELL)
      .setDepth(ABOVE_EVERYTHING)
    this.cameras.main.setRoundPixels(false)
    this.onReady()
  }

  update(_time: number, millis: number) {
    this.own.advance(millis, this.controls.direction())
    const views = this.others.shown(performance.now())
    const place = this.own.shown()
    const direction = this.controls.direction()
    const mine = views.find(({ id }) => id === this.you)
    const standsStill = direction.x === 0 && direction.y === 0
    const walkers: WalkerView[] = [
      ...views.filter(({ id }) => id !== this.you),
      {
        id: this.you,
        ...place,
        lookX: standsStill ? (mine?.lookX ?? 0) : direction.x,
        lookY: standsStill ? (mine?.lookY ?? 100) : direction.y,
      },
    ]
    for (const [id, { image }] of this.shown) {
      if (!walkers.some((walker) => walker.id === id)) {
        image.destroy()
        this.shown.delete(id)
      }
    }
    walkers.forEach((walker) => this.showWalker(walker, millis))
    this.follow(place)
    this.showDarkness()
  }

  private texture(
    name: string,
    width: number,
    height: number,
    draw: (paint: Paint) => void,
    middle = { left: 0, top: 0 },
  ) {
    if (!this.textures.exists(name)) {
      const texture = this.textures.createCanvas(name, width, height)!
      draw(painter(texture.context, middle.left, middle.top))
      texture.refresh()
    }
  }

  private showWalker({ id, x, y, lookX, lookY }: WalkerView, millis: number) {
    const angle = Math.atan2(lookY, lookX)
    let walker = this.shown.get(id)
    if (!walker) {
      for (const picture of [0, 1, 2] as const) {
        this.texture(`walker ${id} ${picture}`, FIGURE.width, FIGURE.height, (paint) =>
          drawWalker(paint, id, picture),
        )
      }
      const image = this.add.image(x, y, `walker ${id} 0`).setOrigin(0.5, 1)
      walker = { image, angle, at: { x, y }, walkedMillis: 0 }
      this.shown.set(id, walker)
    }
    const moved = Math.abs(walker.at.x - x) + Math.abs(walker.at.y - y) > 0.01
    walker.walkedMillis = moved ? walker.walkedMillis + millis : 0
    walker.at = { x, y }
    // The light turns quickly but not at once, the short way round.
    const turn = Math.atan2(Math.sin(angle - walker.angle), Math.cos(angle - walker.angle))
    walker.angle += turn * Math.min(1, millis / 90)
    const picture = moved
      ? STEPS_OF_WALK[Math.floor(walker.walkedMillis / WALK_PICTURE_MILLIS) % STEPS_OF_WALK.length]
      : 0
    walker.image
      .setPosition(this.sharp(x), this.sharp(y))
      .setDepth(y)
      .setTexture(`walker ${id} ${picture}`)
  }

  // A place that falls on a pixel of the screen, so that nothing flickers while it scrolls.
  private sharp(place: number) {
    const { zoom } = this.cameras.main
    return Math.round(place * zoom) / zoom
  }

  private follow({ x, y }: Point) {
    const camera = this.cameras.main
    const width = camera.width / camera.zoom
    const height = camera.height / camera.zoom
    const within = (middle: number, seen: number, all: number) =>
      seen >= all ? all / 2 : Math.min(all - seen / 2, Math.max(seen / 2, middle))
    camera.setScroll(
      this.sharp(within(x, width, this.map.width) - width / 2) - (camera.width - width) / 2,
      this.sharp(within(y - FIGURE.height / 2, height, this.map.height) - height / 2) -
        (camera.height - height) / 2,
    )
  }

  private showDarkness() {
    const night = this.controls.night()
    this.darkImage.setVisible(night)
    if (!night) {
      return
    }
    const camera = this.cameras.main
    const seenWidth = camera.width / camera.zoom
    const seenHeight = camera.height / camera.zoom
    const seenLeft = camera.scrollX + (camera.width - seenWidth) / 2
    const seenTop = camera.scrollY + (camera.height - seenHeight) / 2
    const columns = Math.ceil(seenWidth / CELL) + 2
    const rows = Math.ceil(seenHeight / CELL) + 2
    if (this.darkness.width !== columns || this.darkness.height !== rows) {
      this.darkness.setSize(columns, rows)
      this.darkImage.setTexture('darkness')
    }
    const left = Math.floor(seenLeft / CELL) * CELL
    const top = Math.floor(seenTop / CELL) * CELL
    const torches: Torch[] = [...this.shown.values()].map(({ at, angle }) => ({
      x: at.x,
      y: at.y - TORCH_HEIGHT,
      angle,
    }))
    const picture = this.darkness.context.createImageData(columns, rows)
    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        const lit = brightness(left + (column + 0.5) * CELL, top + (row + 0.5) * CELL, torches)
        picture.data.set(SHADES[lit], (row * columns + column) * 4)
      }
    }
    this.darkness.context.putImageData(picture, 0, 0)
    this.darkness.refresh()
    this.darkImage.setPosition(left, top)
  }
}

/** Shows the world in the element and keeps it as large as the element. */
export function startWorld(
  parent: HTMLElement,
  map: WorldMap,
  you: number,
  own: OwnWalk,
  others: OtherWalks,
  controls: WorldControls,
) {
  const scene = new WorldScene(map, you, own, others, controls, () => resized.observe(parent))
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    scene,
    scale: { mode: Phaser.Scale.NONE, width: 1, height: 1 },
    pixelArt: true,
    banner: false,
    audio: { noAudio: true },
    input: { keyboard: false, mouse: false, touch: false, gamepad: false },
    backgroundColor: '#05030c',
  })
  // Phaser draws in real pixels of the screen, and the page shows the picture smaller again.
  const fit = () => {
    const density = window.devicePixelRatio || 1
    const width = Math.max(1, Math.round(parent.clientWidth * density))
    const height = Math.max(1, Math.round(parent.clientHeight * density))
    game.scale.resize(width, height)
    game.canvas.style.width = `${parent.clientWidth}px`
    game.canvas.style.height = `${parent.clientHeight}px`
    const seen = parent.clientWidth < 700 ? 240 : 480
    scene.cameras.main.setZoom(Math.max(1, Math.round(width / seen)))
  }
  const resized = new ResizeObserver(fit)
  return {
    measured: (): Measured => ({
      picturesPerSecond: Math.round(game.loop.actualFps),
      corrected: own.corrected,
      walkers: others.shown(performance.now()).length,
    }),
    stop: () => {
      resized.disconnect()
      game.destroy(true)
    },
  }
}
