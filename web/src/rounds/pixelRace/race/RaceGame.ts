import Phaser from 'phaser'
import type { Extra, SeenCar } from '@/generated/messages'
import type { Paint } from '@/looks/hideAndSeekWorld/propArt'
import { BOX, CAR, drawBox, drawCar, drawExtra, extraSize } from '@/looks/pixelRace/carArt'
import {
  PIXEL_RACE_PALETTE as P,
  TEAM_PLATES,
  carColour,
  numberOf,
} from '@/looks/pixelRace/palette'
import { drawTrack } from '@/looks/pixelRace/trackArt'
import { PICTURE_FONT, phaserPicture } from '@/rounds/moving/phaserPicture'
import type { RaceWatch } from './RaceWatch'
import { FIELD } from './car'
import { roadOf } from './road'

/** So much of the field a phone shows around the own car, from top to bottom. */
const CLOSE_HEIGHT = 170
const ON_THE_ROAD = 1
const CARS = 10
const ABOVE = 8
const TEXT = 5
const SPIN_TICKS = 20
const LEAST_TEXT = 12
/** The height of the names in pixels of the field. */
const NAME_SIZE = 13
const SMOKE_MILLIS = 350
const SMOKE_EVERY_MILLIS = 60
const MOST_SMOKE = 90
const NAME_AWAY = 17

export type RaceGame = { stop: () => void }

type ShownCar = {
  image: Phaser.GameObjects.Image
  bubble: Phaser.GameObjects.Image
  name: Phaser.GameObjects.Text
}
type Smoke = { x: number; y: number; at: number; colour: string }

class RaceScene extends Phaser.Scene {
  private readonly cars = new Map<number, ShownCar>()
  private readonly traps = new Map<number, Phaser.GameObjects.Image>()
  private readonly boxes: Phaser.GameObjects.Image[] = []
  private readonly smokes: Smoke[] = []
  private smokedAt = 0
  private track!: Phaser.GameObjects.Image
  private front!: Phaser.GameObjects.Graphics

  constructor(
    private readonly watch: RaceWatch,
    private readonly close: () => boolean,
    private readonly onReady: () => void,
  ) {
    super('race')
  }

  create() {
    this.track = this.add.image(0, 0, this.trackTexture()).setOrigin(0)
    this.texture('box', BOX, drawBox)
    this.front = this.add.graphics().setDepth(ABOVE)
    this.onReady()
  }

  arrange() {
    const camera = this.cameras.main
    const { width, height } = this.scale
    camera.setViewport(0, 0, width, height)
    if (this.close()) {
      camera.setZoom(Math.max(height / CLOSE_HEIGHT, width / FIELD.width))
      camera.setBounds(0, 0, FIELD.width, FIELD.height)
    } else {
      camera.removeBounds()
      camera.setZoom(Math.min(width / FIELD.width, height / FIELD.height))
      camera.centerOn(FIELD.width / 2, FIELD.height / 2)
    }
    this.cars.forEach(({ name }) => name.setScale(this.textScale()))
  }

  update() {
    const now = performance.now()
    this.watch.advance()
    this.track.setTexture(this.trackTexture())
    const cars = this.watch.cars()
    this.showBoxes(now)
    this.showTraps()
    this.front.clear()
    this.showSmoke(cars, now)
    this.showCars(cars, now)
  }

  private trackTexture() {
    const id = this.watch.track()
    const road = roadOf(id)
    this.texture(`track ${id}`, FIELD, (paint) =>
      drawTrack(
        paint,
        id,
        FIELD,
        (x, y) => {
          const { progress, distance } = road.nearestOfAll(x, y)
          return { along: progress, distance }
        },
        road.lap,
      ),
    )
    return `track ${id}`
  }

  private texture(
    name: string,
    { width, height }: { width: number; height: number },
    draw: (paint: Paint) => void,
  ) {
    if (!this.textures.exists(name)) {
      const texture = this.textures.createCanvas(name, width, height)!
      const { context } = texture
      draw((x, y, wide, high, colour) => {
        context.fillStyle = colour
        context.fillRect(x, y, wide, high)
      })
      texture.refresh()
    }
    return name
  }

  private extraTexture(extra: Extra) {
    return this.texture(`extra ${extra}`, extraSize(extra), (paint) => drawExtra(paint, extra))
  }

  private textScale() {
    const density = globalThis.devicePixelRatio || 1
    const size = NAME_SIZE * (this.cameras.main.zoom / density)
    return Math.max(1, LEAST_TEXT / size) * (NAME_SIZE / 16)
  }

  private showBoxes(now: number) {
    const spots = this.watch.boxes()
    while (this.boxes.length < spots.length) {
      this.boxes.push(this.add.image(0, 0, 'box').setDepth(ON_THE_ROAD))
    }
    this.boxes.forEach((image, index) => {
      const spot = spots[index]
      image.setVisible(spot !== undefined)
      if (spot) {
        image.setPosition(spot.x, spot.y + Math.round(Math.sin(now / 250 + spot.x)))
      }
    })
  }

  private showTraps() {
    const traps = this.watch.traps()
    for (const [id, image] of this.traps) {
      if (!traps.some((trap) => trap.id === id)) {
        image.destroy()
        this.traps.delete(id)
      }
    }
    for (const { id, kind, x, y } of traps) {
      if (!this.traps.has(id)) {
        this.traps.set(id, this.add.image(x, y, this.extraTexture(kind)).setDepth(ON_THE_ROAD))
      }
    }
  }

  private showSmoke(cars: SeenCar[], now: number) {
    if (now - this.smokedAt > SMOKE_EVERY_MILLIS) {
      this.smokedAt = now
      for (const { x, y, heading, turbo, slip, spin } of cars) {
        if (turbo > 0 || slip > 0 || spin > 0) {
          this.smokes.push({
            x: x - Math.cos(heading) * 14,
            y: y - Math.sin(heading) * 14,
            at: now,
            colour: turbo > 0 ? P.flame : P.smoke,
          })
        }
      }
    }
    while (
      this.smokes.length > MOST_SMOKE ||
      (this.smokes[0] && now - this.smokes[0].at > SMOKE_MILLIS)
    ) {
      this.smokes.shift()
    }
    for (const { x, y, at, colour } of this.smokes) {
      const part = (now - at) / SMOKE_MILLIS
      const size = 3 + part * 4
      this.front
        .fillStyle(numberOf(part < 0.3 && colour === P.flame ? P.flameLight : colour), 1 - part)
        .fillRect(x - size / 2, y - size / 2, size, size)
    }
  }

  private showCars(cars: SeenCar[], now: number) {
    for (const [number, { image, bubble, name }] of this.cars) {
      if (!cars.some((car) => car.number === number)) {
        ;[image, bubble, name].forEach((part) => part.destroy())
        this.cars.delete(number)
      }
    }
    const mine = this.watch.myNumber()
    for (const car of cars) {
      const { number, x, y, heading, spin, slip } = car
      const shown = this.cars.get(number) ?? this.newCar(number, number === mine)
      const wobble = slip > 0 ? Math.sin(now / 45) * 0.35 : 0
      const spun = spin > 0 ? ((SPIN_TICKS - spin) / SPIN_TICKS) * Math.PI * 2 : 0
      shown.image.setPosition(x, y).setRotation(heading + wobble + spun)
      shown.bubble.setPosition(x, y).setVisible(car.bubble)
      const above = y > NAME_AWAY + 10
      shown.name.setPosition(
        Phaser.Math.Clamp(
          x,
          shown.name.displayWidth / 2 + 1,
          FIELD.width - shown.name.displayWidth / 2 - 1,
        ),
        above ? y - NAME_AWAY : y + NAME_AWAY,
      )
      this.showTeam(number, shown.name)
      if (number === mine) {
        this.showCorners(x, y)
        if (this.close()) {
          this.cameras.main.centerOn(x, y)
        }
      }
    }
  }

  /** A line in the colour of the team under the name. */
  private showTeam(number: number, { x, y, displayWidth, displayHeight }: Phaser.GameObjects.Text) {
    const driver = this.watch.drivers().find((each) => each.number === number)
    if (driver) {
      this.front
        .fillStyle(numberOf(TEAM_PLATES[driver.team]), 1)
        .fillRect(x - displayWidth / 2, y + displayHeight / 2, displayWidth, 2)
    }
  }

  /** Four corners around the own car. */
  private showCorners(x: number, y: number) {
    this.front.fillStyle(numberOf(P.box), 1)
    for (const sideX of [-1, 1]) {
      for (const sideY of [-1, 1]) {
        const cornerX = x + sideX * 17
        const cornerY = y + sideY * 17
        this.front.fillRect(cornerX - (sideX > 0 ? 6 : 0), cornerY - 1, 6, 2)
        this.front.fillRect(cornerX - 1, cornerY - (sideY > 0 ? 6 : 0), 2, 6)
      }
    }
  }

  private newCar(number: number, mine: boolean): ShownCar {
    const driver = this.watch.drivers().find((each) => each.number === number)!
    const colour = carColour(number)
    const image = this.add
      .image(
        0,
        0,
        this.texture(`car ${number}`, CAR, (paint) => drawCar(paint, colour)),
      )
      .setDepth(mine ? CARS + 1 : CARS)
    const bubble = this.add
      .image(0, 0, this.extraTexture('BLASE'))
      .setScale(1.5)
      .setDepth(CARS + 2)
    const name = this.add
      .text(0, 0, mine ? 'Du' : driver.nickname, {
        fontFamily: PICTURE_FONT,
        fontSize: '16px',
        color: colour,
        backgroundColor: P.plate,
        padding: { left: 4, right: 4, top: 0, bottom: 1 },
      })
      .setResolution(4)
      .setOrigin(0.5)
      // Below the cars, so that at the start nobody hides under the name of another.
      .setDepth(mine ? TEXT + 1 : TEXT)
      .setAlpha(0.92)
      .setScale(this.textScale())
    const shown = { image, bubble, name }
    this.cars.set(number, shown)
    return shown
  }
}

/**
 * Shows the race in the element and keeps it as large as the element allows.
 *
 * @param close whether to show only a part around the own car
 */
export function startRace(parent: HTMLElement, watch: RaceWatch, close: () => boolean): RaceGame {
  const scene = new RaceScene(watch, close, () => {
    fit()
    resized.observe(parent)
  })
  const { game, fit } = phaserPicture(parent, scene, P.ink, () => scene.arrange())
  const resized = new ResizeObserver(fit)
  return {
    stop: () => {
      resized.disconnect()
      game.destroy(true)
    },
  }
}
