import Phaser from 'phaser'
import type { RoomPlayer } from '@/connection/roomPlayers'
import type { MuseumCamera, MuseumFigure } from '@/generated/messages'
import { FIGURE, drawWalker } from '@/looks/hideAndSeekWorld/walkerArt'
import type { Paint } from '@/looks/hideAndSeekWorld/propArt'
import {
  EXHIBIT_ART,
  FRAME,
  FRAME_ABOVE_THE_FLOOR,
  drawBuilding,
  drawCamera,
  drawCameraEye,
  drawFrame,
  drawMask,
} from '@/looks/museumNight/museumArt'
import { MUSEUM_PALETTE, SNEAKING, WATCHING } from '@/looks/museumNight/palette'
import { liftedNames } from '@/rounds/moving/names'
import { PICTURE_FONT, phaserPicture } from '@/rounds/moving/phaserPicture'
import type { Point } from '@/rounds/moving/worldMap'
import { CELL, LIGHT_PICTURE, paintLight, reaches, type Light } from './light'
import { MUSEUM, middleOf, roomOf } from './museum'
import type { MuseumWatch } from './MuseumWatch'

const STEPS_OF_WALK = [1, 0, 2, 0] as const
const WALK_PICTURE_MILLIS = 110
const TURN_MILLIS = 90
const ALARM_MILLIS = 5000
const NAME_ROW = 13
const BAR_WIDTH = 28

const FLOOR_DEPTH = -3
const PICTURE_DEPTH = -2
const LIGHT_DEPTH = -1
const ABOVE_ALL = 10_000

/** The part of the museum a window shows on a phone, on a large screen and in between. */
const seenWidth = (width: number) => (width < 460 ? 240 : width < 900 ? 340 : 460)

/** With a little of the walls, so that the camera itself is in the picture. */
const WIDEST_ROOM = 244

/** What the picture shows: the surroundings of the own figure, the room of the own camera or all. */
export type Shown = 'figure' | 'camera' | 'whole'

export type MuseumPicture = {
  show: (shown: Shown) => void
  alarm: (place: Point) => void
  measured: () => { picturesPerSecond: number; corrected: number }
  stop: () => void
}

type ShownFigure = {
  image: Phaser.GameObjects.Image
  name: Phaser.GameObjects.Text
  loot: Phaser.GameObjects.Image[]
  angle: number
  at: Point
  walkedMillis: number
}

type ShownCamera = {
  mount: Phaser.GameObjects.Image
  eye: Phaser.GameObjects.Image
  number: Phaser.GameObjects.Text
  angle: number
}

function painter(context: CanvasRenderingContext2D, left = 0, top = 0): Paint {
  return (x, y, width, height, colour) => {
    context.fillStyle = colour
    context.fillRect(x + left, y + top, width, height)
  }
}

const colourOf = (colour: string) => Phaser.Display.Color.HexStringToColor(colour).color
const shortWay = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle))

class MuseumScene extends Phaser.Scene {
  private readonly shown = new Map<string, ShownFigure>()
  private readonly cases = new Map<number, ShownCamera>()
  private readonly hooks = new Map<number, Phaser.GameObjects.Image>()
  private readonly exhibits: { image: Phaser.GameObjects.Image; front: Point }[] = []
  private night!: Phaser.Textures.CanvasTexture
  private nightPicture!: ImageData
  private nightImage!: Phaser.GameObjects.Image
  private bars!: Phaser.GameObjects.Graphics
  private bang!: Phaser.GameObjects.Text
  private alarmUntil = -Infinity
  private lastPictureAt = performance.now()
  private view: Shown = 'whole'

  constructor(
    private readonly watch: MuseumWatch,
    private readonly players: () => ReadonlyMap<string, RoomPlayer>,
    private readonly direction: () => Point,
    private readonly onReady: () => void,
  ) {
    super('museum')
  }

  create() {
    this.texture('building', MUSEUM.width, MUSEUM.height, (paint) => drawBuilding(paint, MUSEUM))
    this.add.image(0, 0, 'building').setOrigin(0).setDepth(FLOOR_DEPTH)
    for (const { kind, x, y, block } of MUSEUM.exhibits) {
      const { width, height, draw } = EXHIBIT_ART[kind]
      this.texture(kind, width, height, (paint) =>
        draw((left, top, w, h, colour) => paint(left + width / 2, top + height, w, h, colour), ''),
      )
      const image = this.add.image(x, y, kind).setOrigin(0.5, 1).setDepth(y)
      this.exhibits.push({ image, front: { x, y: block.y + block.height + CELL / 2 } })
    }
    this.texture('case', 14, 12, (paint) => drawCamera(paint, false))
    this.texture('own case', 14, 12, (paint) => drawCamera(paint, true))
    this.texture('eye', 7, 7, (paint) => drawCameraEye(paint, true))
    this.texture('blind eye', 7, 7, (paint) => drawCameraEye(paint, false))
    this.night = this.textures.createCanvas('night', LIGHT_PICTURE.width, LIGHT_PICTURE.height)!
    this.nightPicture = this.night.context.createImageData(
      LIGHT_PICTURE.width,
      LIGHT_PICTURE.height,
    )
    this.nightImage = this.add
      .image(0, 0, 'night')
      .setOrigin(0)
      .setScale(CELL)
      .setDepth(LIGHT_DEPTH)
    this.bars = this.add.graphics().setDepth(ABOVE_ALL)
    this.bang = this.text('!', MUSEUM_PALETTE.alarm).setFontSize(48).setVisible(false)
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
    this.forgetAllBut(figures)
    this.bars.clear()
    figures.forEach((figure) => this.showFigure(figure, millis))
    this.spreadNames()
    this.showPictures()
    const cameras = this.watch.cameras()
    cameras.forEach((camera) => this.showCamera(camera, millis))
    this.showLight(figures, cameras)
    this.bang.setVisible(now < this.alarmUntil && Math.floor(now / 250) % 3 !== 0)
    this.look(figures)
  }

  show(shown: Shown) {
    this.view = shown
    this.arrange()
  }

  arrange() {
    const camera = this.cameras.main
    const { width, height } = this.scale
    const density = globalThis.devicePixelRatio || 1
    camera
      .setZoom(
        this.view === 'whole'
          ? Math.min(width / MUSEUM.width, height / MUSEUM.height)
          : this.view === 'camera' && width / density < 460
            ? Math.max(1, Math.floor(width / WIDEST_ROOM))
            : Math.max(1, Math.round(width / seenWidth(width / density))),
      )
      .setRoundPixels(false)
      .setBackgroundColor(MUSEUM_PALETTE.dark)
  }

  alarm({ x, y }: Point) {
    this.alarmUntil = performance.now() + ALARM_MILLIS
    this.bang.setPosition(x, y - 40)
  }

  private text(content: string, colour: string) {
    return this.add
      .text(0, 0, content, { fontFamily: PICTURE_FONT, fontSize: '16px', color: colour })
      .setResolution(4)
      .setStroke(MUSEUM_PALETTE.textEdge, 4)
      .setOrigin(0.5, 1)
      .setDepth(ABOVE_ALL)
  }

  private texture(name: string, width: number, height: number, draw: (paint: Paint) => void) {
    if (!this.textures.exists(name)) {
      const texture = this.textures.createCanvas(name, width, height)!
      draw(painter(texture.context))
      texture.refresh()
    }
  }

  private forgetAllBut(figures: MuseumFigure[]) {
    for (const [nickname, { image, name, loot }] of this.shown) {
      if (!figures.some((figure) => figure.nickname === nickname)) {
        ;[image, name, ...loot].forEach((each) => each.destroy())
        this.shown.delete(nickname)
      }
    }
  }

  private showFigure(figure: MuseumFigure, millis: number) {
    const { nickname, guards, x, y, lookX, lookY, carries, out } = figure
    const player = this.players().get(nickname)
    if (!player) {
      return
    }
    const angle = Math.atan2(lookY, lookX)
    const look = `${nickname} ${guards ? 'guards' : 'sneaks'}`
    // Whoever sneaked in one half guards in the next and looks different then.
    for (const picture of [0, 1, 2] as const) {
      this.texture(`${look} ${picture}`, FIGURE.width, FIGURE.height, (paint) => {
        drawWalker(paint, player, picture)
        if (look.endsWith('sneaks')) {
          drawMask(paint)
        }
      })
    }
    const shown = this.shown.get(nickname) ?? this.newFigure(figure, player, look, angle)
    const moved = Math.abs(shown.at.x - x) + Math.abs(shown.at.y - y) > 0.01
    shown.walkedMillis = moved ? shown.walkedMillis + millis : 0
    shown.at = { x, y }
    // The light turns quickly but not at once, the short way round.
    shown.angle += shortWay(angle - shown.angle) * Math.min(1, millis / TURN_MILLIS)
    const step = Math.floor(shown.walkedMillis / WALK_PICTURE_MILLIS) % STEPS_OF_WALK.length
    shown.image
      .setTexture(`${look} ${moved ? STEPS_OF_WALK[step] : 0}`)
      .setPosition(this.sharp(x), this.sharp(y))
      .setDepth(y)
      .setAlpha(out ? 0.4 : 1)
    shown.name
      .setPosition(this.sharp(x), this.sharp(y) - 44)
      .setText(out ? `${nickname} (Pause)` : nickname)
    this.showLoot(shown, carries)
    this.showBar(figure)
  }

  private newFigure(
    { nickname, x, y }: MuseumFigure,
    player: RoomPlayer,
    look: string,
    angle: number,
  ) {
    const name = this.text(
      nickname,
      player.team === 'RED' ? MUSEUM_PALETTE.nameOfRed : MUSEUM_PALETTE.nameOfBlue,
    )
    const image = this.add.image(x, y, `${look} 0`).setOrigin(0.5, 1)
    const shown: ShownFigure = { image, name, loot: [], angle, at: { x, y }, walkedMillis: 0 }
    this.shown.set(nickname, shown)
    return shown
  }

  /** The pictures somebody carries, small beside them. */
  private showLoot({ loot, at }: ShownFigure, carries: number) {
    while (loot.length > carries) {
      loot.pop()!.destroy()
    }
    while (loot.length < carries) {
      this.frameTexture('sun')
      loot.push(this.add.image(0, 0, 'frame sun').setScale(0.6).setOrigin(0.5, 1))
    }
    loot.forEach((image, index) =>
      image
        .setPosition(this.sharp(at.x) + (index === 0 ? -14 : 14), this.sharp(at.y) - 6)
        .setDepth(at.y + 0.5),
    )
  }

  /** How much of a picture is off the wall, or how close somebody is to being caught. */
  private showBar({ x, y, hanging, lit, out }: MuseumFigure) {
    const percent = lit > 0 ? lit : hanging
    if (percent === 0 || out) {
      return
    }
    const left = this.sharp(x) - BAR_WIDTH / 2
    const top = this.sharp(y) + 4
    const colour = lit > 0 ? MUSEUM_PALETTE.lit : MUSEUM_PALETTE.hanging
    this.bars.fillStyle(colourOf(MUSEUM_PALETTE.textEdge)).fillRect(left - 1, top - 1, 30, 7)
    this.bars.fillStyle(colourOf(MUSEUM_PALETTE.barEmpty)).fillRect(left, top, BAR_WIDTH, 5)
    this.bars.fillStyle(colourOf(colour)).fillRect(left, top, (BAR_WIDTH * percent) / 100, 5)
  }

  private spreadNames() {
    const names = [...this.shown.values()].map(({ name }) => name)
    const lifts = liftedNames(names.map(({ x, y, width }) => ({ x, y, width, height: NAME_ROW })))
    names.forEach((name, index) => name.setY(name.y - lifts[index]))
  }

  private frameTexture(kind: string | null) {
    const name = `frame ${kind}`
    this.texture(name, FRAME.width, FRAME.height, (paint) => drawFrame(paint, kind))
    return name
  }

  private showPictures() {
    const { all, empty } = this.watch.places()
    for (const [place, image] of this.hooks) {
      if (!all.includes(place)) {
        image.destroy()
        this.hooks.delete(place)
      }
    }
    for (const place of all) {
      const { x, y, picture } = MUSEUM.places[place]
      const texture = this.frameTexture(empty.includes(place) ? null : picture)
      let image = this.hooks.get(place)
      if (!image) {
        image = this.add
          .image(x, y - FRAME_ABOVE_THE_FLOOR, texture)
          .setOrigin(0.5, 1)
          .setDepth(PICTURE_DEPTH)
        this.hooks.set(place, image)
      }
      image.setTexture(texture)
    }
  }

  private showCamera(camera: MuseumCamera, millis: number) {
    const { number } = camera
    const { x, y } = MUSEUM.cameras[number]
    const angle = (camera.angle * Math.PI) / 180
    let shown = this.cases.get(number)
    if (!shown) {
      shown = {
        mount: this.add.image(x, y, 'case').setDepth(ABOVE_ALL - 2),
        eye: this.add.image(x, y, 'eye').setDepth(ABOVE_ALL - 1),
        number: this.text(`${number + 1}`, MUSEUM_PALETTE.planCamera).setPosition(x, y - 6),
        angle,
      }
      this.cases.set(number, shown)
    }
    shown.angle += shortWay(angle - shown.angle) * Math.min(1, millis / TURN_MILLIS)
    shown.mount.setTexture(this.watch.ownCamera()?.number === number ? 'own case' : 'case')
    shown.eye
      .setTexture(this.watch.hasPower() ? 'eye' : 'blind eye')
      .setPosition(x + Math.cos(shown.angle) * 9, y + Math.sin(shown.angle) * 9)
  }

  private showLight(figures: MuseumFigure[], cameras: MuseumCamera[]) {
    const isNight = this.watch.isNight()
    this.nightImage.setVisible(isNight)
    const lights: Light[] = []
    if (isNight) {
      if (this.watch.hasPower()) {
        cameras.forEach(({ number, ...camera }) => {
          const angle = (this.cases.get(number)!.angle * 180) / Math.PI
          lights.push(this.watch.lightOf({ ...camera, number, angle }))
        })
      }
      figures.forEach(({ nickname, guards }) => {
        const shown = this.shown.get(nickname)
        if (guards && shown) {
          lights.push(this.watch.torchOf(shown.at, shown.angle))
        }
      })
      paintLight(this.nightPicture.data, lights, this.watch.isSneaking() ? SNEAKING : WATCHING)
      this.night.context.putImageData(this.nightPicture, 0, 0)
      this.night.refresh()
    }
    this.exhibits.forEach(({ image, front }) => {
      const bright = !isNight || lights.some((light) => reaches(light, front.x, front.y))
      image.setTint(bright ? 0xffffff : colourOf(MUSEUM_PALETTE.exhibitInTheDark))
    })
  }

  // A place that falls on a pixel of the screen, so that nothing flickers while it scrolls.
  private sharp(place: number) {
    const { zoom } = this.cameras.main
    return Math.round(place * zoom) / zoom
  }

  private look(figures: MuseumFigure[]) {
    const camera = this.cameras.main
    const width = camera.width / camera.zoom
    const height = camera.height / camera.zoom
    const { x, y } = this.middle(figures)
    const within = (middle: number, seen: number, all: number) =>
      seen >= all ? all / 2 : Math.min(all - seen / 2, Math.max(seen / 2, middle))
    camera.setScroll(
      this.sharp(within(x, width, MUSEUM.width) - width / 2) - (camera.width - width) / 2,
      this.sharp(within(y, height, MUSEUM.height) - height / 2) - (camera.height - height) / 2,
    )
  }

  private middle(figures: MuseumFigure[]): Point {
    const own = this.watch.mine()
    const camera = this.watch.ownCamera()
    if (this.view === 'camera' && camera) {
      return middleOf(roomOf(camera))
    }
    if (this.view === 'figure' && own) {
      const { x, y } = figures.find(({ nickname }) => nickname === own.nickname) ?? own
      return { x, y: y - FIGURE.height / 2 }
    }
    return middleOf({ x: 0, y: 0, width: MUSEUM.width, height: MUSEUM.height })
  }
}

/** Shows the museum in the element and keeps it as large as the element. */
export function startMuseum(
  parent: HTMLElement,
  watch: MuseumWatch,
  players: () => ReadonlyMap<string, RoomPlayer>,
  direction: () => Point,
  first: Shown,
): MuseumPicture {
  let shown = first
  let ready = false
  const scene = new MuseumScene(watch, players, direction, () => {
    ready = true
    scene.show(shown)
    fit()
    resized.observe(parent)
  })
  const { game, fit } = phaserPicture(parent, scene, MUSEUM_PALETTE.dark, () => scene.arrange())
  const resized = new ResizeObserver(fit)
  return {
    show: (next) => {
      shown = next
      if (ready) {
        scene.show(next)
      }
    },
    alarm: (place) => {
      if (ready) {
        scene.alarm(place)
      }
    },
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
