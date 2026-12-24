import { HIDE_AND_SEEK_PALETTE } from '@/looks/hideAndSeekWorld/palette'
import Phaser from 'phaser'
import type { HideAndSeekFigure, Thing, WorldPlace } from '@/generated/messages'
import type { RoomPlayer } from '@/connection/roomPlayers'
import { COSTUME_ART, drawPlayerInside } from '@/looks/hideAndSeekWorld/costumeArt'
import { CELL, SHADES, paintDarkness, type Torch } from './darkness'
import { drawGround } from '@/looks/hideAndSeekWorld/ground'
import { PROP_ART, type Paint } from '@/looks/hideAndSeekWorld/propArt'
import { liftedNames } from './names'
import type { Watch } from './Watch'
import { FIGURE, drawWalker } from '@/looks/hideAndSeekWorld/walkerArt'
import { WORLD, openPart, type Point } from './worldMap'

const STEPS_OF_WALK = [1, 0, 2, 0] as const
const WALK_PICTURE_MILLIS = 110
const DARKNESS_DEPTH = 10_000
const ABOVE_THE_DARKNESS = 10_001
const TORCH_HEIGHT = 20
const DUCKED_ROWS = 15
const NAME_ROW = 13
const GIGGLE_MILLIS = 1600
const CAMERA_MILLIS = 350
/** The world a window shows on a phone, on a large screen and in between, in world pixels. */
const seenWidth = (width: number) => (width < 460 ? 240 : width < 900 ? 340 : 480)

/** A window onto the world, in parts of the whole picture. */
export type WorldWindow = {
  /** Whom it follows, or a fixed place. */
  follow: string | Point
  x: number
  y: number
  width: number
  height: number
}

/** Shows at the edge of a window where somebody giggles outside of it. */
export type Arrow = { key: string; x: number; y: number; angle: number }

export type WorldPicture = {
  show: (windows: WorldWindow[]) => void
  giggle: (places: WorldPlace[]) => Arrow[]
  measured: () => { picturesPerSecond: number; corrected: number }
  stop: () => void
}

type ShownFigure = {
  image: Phaser.GameObjects.Image
  name: Phaser.GameObjects.Text
  angle: number
  at: Point
  walkedMillis: number
}

function painter(context: CanvasRenderingContext2D, left = 0, top = 0): Paint {
  return (x, y, width, height, colour) => {
    context.fillStyle = colour
    context.fillRect(x + left, y + top, width, height)
  }
}

class WorldScene extends Phaser.Scene {
  private readonly shown = new Map<string, ShownFigure>()
  private readonly things = new Map<string, Phaser.GameObjects.Image>()
  private readonly rustles: Phaser.GameObjects.Text[] = []
  private darkness!: Phaser.Textures.CanvasTexture
  private darkPicture!: ImageData
  private darkImage!: Phaser.GameObjects.Image
  private closed!: Phaser.GameObjects.Graphics
  private closedFor = ''
  private lastPictureAt = performance.now()
  private windows: WorldWindow[] = []
  private readonly middles: Point[] = []
  private giggles: { place: WorldPlace; until: number; text: Phaser.GameObjects.Text }[] = []

  constructor(
    private readonly watch: Watch,
    private readonly players: () => ReadonlyMap<string, RoomPlayer>,
    private readonly direction: () => Point,
    private readonly onReady: () => void,
  ) {
    super('world')
  }

  create() {
    this.texture('ground', WORLD.width, WORLD.height, (paint) => drawGround(paint, WORLD))
    this.add.image(0, 0, 'ground').setOrigin(0).setDepth(-1)
    for (const { kind, color, x, y } of WORLD.props) {
      const art = PROP_ART[kind]
      const name = `${kind} ${color ?? ''}`
      this.standing(name, art, (paint) => art.draw(paint, color ?? HIDE_AND_SEEK_PALETTE.plain))
      this.add.image(x, y, name).setOrigin(0.5, 1).setDepth(y)
    }
    this.closed = this.add.graphics().setDepth(ABOVE_THE_DARKNESS)
    const columns = Math.ceil(WORLD.width / CELL)
    const rows = Math.ceil(WORLD.height / CELL)
    this.darkness = this.textures.createCanvas('darkness', columns, rows)!
    this.darkPicture = this.darkness.context.createImageData(columns, rows)
    this.darkImage = this.add
      .image(0, 0, 'darkness')
      .setOrigin(0)
      .setScale(CELL)
      .setDepth(DARKNESS_DEPTH)
    this.onReady()
  }

  update() {
    // Phaser's own time between two pictures is smoothed and falls behind on a slow device, where
    // the figure would then walk slower than on the others.
    const now = performance.now()
    const millis = now - this.lastPictureAt
    this.lastPictureAt = now
    const direction = this.direction()
    this.watch.advance(millis, direction)
    const figures = this.watch.figures(direction)
    for (const [nickname, { image, name }] of this.shown) {
      if (!figures.some((figure) => figure.nickname === nickname)) {
        image.destroy()
        name.destroy()
        this.shown.delete(nickname)
      }
    }
    figures.forEach((figure) => this.showFigure(figure, millis))
    this.spreadNames()
    this.showThings(this.watch.things())
    this.showRustles()
    this.showGiggles()
    this.showClosedPart()
    this.showDarkness(figures)
    this.windows.forEach((window, index) => this.follow(window, index, figures, millis))
  }

  arrange(windows: WorldWindow[]) {
    this.windows = windows
    const { width, height } = this.scale
    while (this.cameras.cameras.length < windows.length) {
      this.cameras.add()
    }
    while (this.cameras.cameras.length > Math.max(1, windows.length)) {
      this.cameras.remove(this.cameras.cameras.at(-1)!)
    }
    windows.forEach((window, index) => {
      const camera = this.cameras.cameras[index]
      const pixels = Math.round(window.width * width)
      camera.setViewport(
        Math.round(window.x * width),
        Math.round(window.y * height),
        pixels,
        Math.round(window.height * height),
      )
      const density = globalThis.devicePixelRatio || 1
      camera.setZoom(Math.max(1, Math.round(pixels / seenWidth(pixels / density))))
      camera.setRoundPixels(false)
      camera.setBackgroundColor(HIDE_AND_SEEK_PALETTE.dark)
    })
  }

  giggle(places: WorldPlace[]): Arrow[] {
    const until = performance.now() + GIGGLE_MILLIS
    for (const place of places) {
      const text = this.text('Hihi!', HIDE_AND_SEEK_PALETTE.giggle).setPosition(
        place.x,
        place.y - 44,
      )
      this.giggles.push({ place, until, text })
    }
    return this.windows.flatMap((window, index) => {
      const middle = this.middles[index]
      const camera = this.cameras.cameras[index]
      if (!middle || !camera) {
        return []
      }
      const halfWidth = camera.width / camera.zoom / 2
      const halfHeight = camera.height / camera.zoom / 2
      return places.flatMap((place, number) => {
        const byX = (place.x - middle.x) / halfWidth
        const byY = (place.y - middle.y) / halfHeight
        const far = Math.max(Math.abs(byX), Math.abs(byY))
        if (far <= 1) {
          return []
        }
        // A little inside the edge of the window.
        const at = (part: number) => 0.5 + (part / far) * 0.44
        return [
          {
            key: `${index} ${number}`,
            x: window.x + at(byX) * window.width,
            y: window.y + at(byY) * window.height,
            angle: Math.atan2(place.y - middle.y, place.x - middle.x),
          },
        ]
      })
    })
  }

  private text(content: string, colour: string) {
    return this.add
      .text(0, 0, content, { fontFamily: 'VT323, monospace', fontSize: '16px', color: colour })
      .setResolution(4)
      .setStroke(HIDE_AND_SEEK_PALETTE.textEdge, 4)
      .setOrigin(0.5, 1)
      .setDepth(ABOVE_THE_DARKNESS)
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

  /** A texture of something drawn around the middle of its lower edge. */
  private standing(
    name: string,
    { width, height }: { width: number; height: number },
    draw: (paint: Paint) => void,
  ) {
    this.texture(name, width, height, draw, { left: width / 2, top: height })
  }

  private showFigure(figure: HideAndSeekFigure, millis: number) {
    const { nickname, x, y, lookX, lookY, costume, ducked, found } = figure
    const player = this.players().get(nickname)
    if (!player) {
      return
    }
    const angle = Math.atan2(lookY, lookX)
    let shown = this.shown.get(nickname)
    if (!shown) {
      for (const picture of [0, 1, 2] as const) {
        this.texture(`${nickname} ${picture}`, FIGURE.width, FIGURE.height, (paint) =>
          drawWalker(paint, player, picture),
        )
      }
      const name = this.text(
        nickname,
        player.team === 'RED' ? HIDE_AND_SEEK_PALETTE.nameOfRed : HIDE_AND_SEEK_PALETTE.nameOfBlue,
      )
      const image = this.add.image(x, y, `${nickname} 0`).setOrigin(0.5, 1)
      shown = { image, name, angle, at: { x, y }, walkedMillis: 0 }
      this.shown.set(nickname, shown)
    }
    const moved = Math.abs(shown.at.x - x) + Math.abs(shown.at.y - y) > 0.01
    shown.walkedMillis = moved ? shown.walkedMillis + millis : 0
    shown.at = { x, y }
    // The light turns quickly but not at once, the short way round.
    const turn = Math.atan2(Math.sin(angle - shown.angle), Math.cos(angle - shown.angle))
    shown.angle += turn * Math.min(1, millis / 90)
    const picture = moved
      ? STEPS_OF_WALK[Math.floor(shown.walkedMillis / WALK_PICTURE_MILLIS) % STEPS_OF_WALK.length]
      : 0
    const { image, name } = shown
    if (costume) {
      const inside = `${costume} with a player`
      const art = COSTUME_ART[costume]
      this.standing(inside, art, (paint) => {
        art.draw(paint, HIDE_AND_SEEK_PALETTE.plain)
        drawPlayerInside(paint)
      })
      image.setTexture(inside).setCrop()
    } else {
      image.setTexture(`${nickname} ${picture}`)
      if (ducked) {
        image.setCrop(0, 0, FIGURE.width, FIGURE.height - DUCKED_ROWS)
      } else {
        image.setCrop()
      }
    }
    const lower = ducked && !costume ? DUCKED_ROWS : 0
    image
      .setPosition(this.sharp(x), this.sharp(y) + lower)
      .setDepth(y)
      .setAlpha(found ? 0.75 : 1)
    name
      .setPosition(this.sharp(x), this.sharp(y) - 44 + lower)
      .setText(found ? `${nickname} gefunden` : nickname)
  }

  private spreadNames() {
    const names = [...this.shown.values()].map(({ name }) => name)
    const lifts = liftedNames(names.map(({ x, y, width }) => ({ x, y, width, height: NAME_ROW })))
    names.forEach((name, index) => name.setY(name.y - lifts[index]))
  }

  private showThings(things: Thing[]) {
    const seen = new Set<string>()
    for (const { kind, x, y } of things) {
      const key = `${kind} ${x} ${y}`
      seen.add(key)
      if (!this.things.has(key)) {
        const art = COSTUME_ART[kind]
        this.standing(kind, art, (paint) => art.draw(paint, HIDE_AND_SEEK_PALETTE.plain))
        this.things.set(key, this.add.image(x, y, kind).setOrigin(0.5, 1).setDepth(y))
      }
    }
    for (const [key, image] of this.things) {
      if (!seen.has(key)) {
        image.destroy()
        this.things.delete(key)
      }
    }
  }

  private showRustles() {
    const places = this.watch.rustles()
    while (this.rustles.length < places.length) {
      this.rustles.push(this.text('raschel', HIDE_AND_SEEK_PALETTE.rustle))
    }
    this.rustles.forEach((text, index) => {
      const place = places[index]
      text.setVisible(place !== undefined)
      if (place) {
        text.setPosition(place.x, place.y - 8)
      }
    })
  }

  private showGiggles() {
    const now = performance.now()
    for (const { place, until, text } of this.giggles) {
      const over = now >= until
      const angle = over ? 0 : Math.sin(now / 45) * 5
      for (const [key, image] of this.things) {
        if (Math.hypot(image.x - place.x, image.y - place.y) < 4 && this.things.has(key)) {
          image.setAngle(angle)
        }
      }
      if (over) {
        text.destroy()
      }
    }
    this.giggles = this.giggles.filter(({ until }) => now < until)
  }

  private showClosedPart() {
    const edge = this.watch.edge()
    const key = JSON.stringify(edge)
    if (key === this.closedFor) {
      return
    }
    this.closedFor = key
    const { x, y, width, height } = openPart(edge)
    const right = x + width
    const bottom = y + height
    this.closed.clear().fillStyle(0x05030c, 1)
    this.closed.fillRect(0, 0, WORLD.width, y)
    this.closed.fillRect(0, bottom, WORLD.width, WORLD.height - bottom)
    this.closed.fillRect(0, y, x, height)
    this.closed.fillRect(right, y, WORLD.width - right, height)
    this.closed.lineStyle(4, 0xa8794a, 1).strokeRect(x + 2, y + 2, width - 4, height - 4)
  }

  // A place that falls on a pixel of the screen, so that nothing flickers while it scrolls.
  private sharp(place: number) {
    const { zoom } = this.cameras.main
    return Math.round(place * zoom) / zoom
  }

  private follow(
    { follow }: WorldWindow,
    index: number,
    figures: HideAndSeekFigure[],
    millis: number,
  ) {
    const camera = this.cameras.cameras[index]
    if (!camera) {
      return
    }
    const goal =
      typeof follow === 'string'
        ? (figures.find(({ nickname }) => nickname === follow) ?? this.middles[index])
        : follow
    const { x, y } = goal ?? WORLD.start
    const width = camera.width / camera.zoom
    const height = camera.height / camera.zoom
    const open = openPart(this.watch.edge())
    const within = (middle: number, seen: number, from: number, all: number) =>
      seen >= all
        ? from + all / 2
        : Math.min(from + all - seen / 2, Math.max(from + seen / 2, middle))
    const wanted = {
      x: within(x, width, open.x, open.width),
      y: within(y - FIGURE.height / 2, height, open.y, open.height),
    }
    // To a fixed place the camera travels, with a figure it goes along.
    const before = typeof follow === 'string' ? undefined : this.middles[index]
    const part = before ? Math.min(1, millis / CAMERA_MILLIS) : 1
    const middle = before
      ? { x: before.x + (wanted.x - before.x) * part, y: before.y + (wanted.y - before.y) * part }
      : wanted
    this.middles[index] = middle
    camera.setScroll(
      this.sharp(middle.x - width / 2) - (camera.width - width) / 2,
      this.sharp(middle.y - height / 2) - (camera.height - height) / 2,
    )
  }

  private showDarkness(figures: HideAndSeekFigure[]) {
    const dark = this.watch.isDark()
    this.darkImage.setVisible(dark)
    if (!dark) {
      return
    }
    const torches: Torch[] = figures.flatMap(({ nickname, seeks, dark: off }) => {
      const shown = this.shown.get(nickname)
      return seeks && !off && shown
        ? [{ x: shown.at.x, y: shown.at.y - TORCH_HEIGHT, angle: shown.angle }]
        : []
    })
    paintDarkness(this.darkPicture, torches, this.watch.isInsider() ? SHADES.dusk : SHADES.night)
    this.darkness.context.putImageData(this.darkPicture, 0, 0)
    this.darkness.refresh()
  }
}

/** Shows the world in the element and keeps it as large as the element. */
export function startWorld(
  parent: HTMLElement,
  watch: Watch,
  players: () => ReadonlyMap<string, RoomPlayer>,
  direction: () => Point,
  firstWindows: WorldWindow[],
): WorldPicture {
  let windows = firstWindows
  let ready = false
  const scene = new WorldScene(watch, players, direction, () => {
    ready = true
    fit()
    resized.observe(parent)
  })
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    scene,
    scale: { mode: Phaser.Scale.NONE, width: 1, height: 1 },
    pixelArt: true,
    banner: false,
    audio: { noAudio: true },
    input: { keyboard: false, mouse: false, touch: false, gamepad: false },
    backgroundColor: HIDE_AND_SEEK_PALETTE.dark,
  })
  // Phaser draws in real pixels of the screen, and the page shows the picture smaller again.
  const fit = () => {
    const density = window.devicePixelRatio || 1
    const width = Math.max(1, Math.round(parent.clientWidth * density))
    const height = Math.max(1, Math.round(parent.clientHeight * density))
    game.scale.resize(width, height)
    game.canvas.style.width = `${parent.clientWidth}px`
    game.canvas.style.height = `${parent.clientHeight}px`
    scene.arrange(windows)
  }
  const resized = new ResizeObserver(fit)
  return {
    show: (next) => {
      windows = next
      if (ready) {
        scene.arrange(windows)
      }
    },
    giggle: (places) => (ready ? scene.giggle(places) : []),
    measured: () => ({
      picturesPerSecond: Math.round(game.loop.actualFps),
      corrected: watch.corrected(),
    }),
    stop: () => {
      resized.disconnect()
      game.destroy(true)
    },
  }
}
