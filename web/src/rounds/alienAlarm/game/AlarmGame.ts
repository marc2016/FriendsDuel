import Phaser from 'phaser'
import type { RoomPlayer } from '@/connection/roomPlayers'
import type { AlienKind, Burst, SeenAlien, SeenDefender } from '@/generated/messages'
import { ALIEN_ART, CRYSTAL } from '@/looks/alienAlarm/alienArt'
import {
  GATE,
  GUN,
  REACTOR,
  drawGate,
  drawGlow,
  drawGun,
  drawMoon,
  drawReactor,
} from '@/looks/alienAlarm/groundArt'
import {
  ALIEN_ALARM_PALETTE as P,
  LASERS,
  attackerColour,
  dimmed,
  energyColour,
  numberOf,
} from '@/looks/alienAlarm/palette'
import type { Paint } from '@/looks/hideAndSeekWorld/propArt'
import { FIGURE, drawWalker } from '@/looks/hideAndSeekWorld/walkerArt'
import { liftedNames } from '@/rounds/moving/names'
import { spreadIn, spreadOut } from '@/rounds/moving/spread'
import {
  paintTexture,
  phaserPicture,
  pictureGraphics,
  pictureWriting,
} from '@/rounds/moving/phaserPicture'
import type { AlarmWatch } from './AlarmWatch'
import {
  FIELD,
  LASER_HEIGHT,
  MIDDLE,
  edgePlace,
  laserEnd,
  sideNamePlace,
  type LaserEnd,
  type Point,
} from './field'

const WALK_MILLIS = 180
const BURST_MILLIS = 420
const WAVE_MILLIS = 700
const TURN_MILLIS = 70
const SIDE_STEP = 8
const FLAT = -10
const LASERS_DEPTH = 1000
const TEXT_DEPTH = 1100
/** How far the name of a defender stands above the feet. */
const NAME_ABOVE = 52
const GUN_LENGTH = 24
const LEAST_TEXT = 13

/** How much of a hidden ghost its own team and all others see. */
const HALF_SEEN = 0.5
const HARDLY_SEEN = 0.1

export type AlarmGame = { shockWave: () => void; stop: () => void }

type ShownAlien = { image: Phaser.GameObjects.Image; glow: Phaser.GameObjects.Image }
type SideName = {
  nickname: string
  label: string
  place: Point
  text: Phaser.GameObjects.Text
  crystal: Phaser.GameObjects.Image
}
type ShownDefender = {
  image: Phaser.GameObjects.Image
  gun: Phaser.GameObjects.Image
  name: Phaser.GameObjects.Text
  angle: number
}

class AlarmScene extends Phaser.Scene {
  private spread = 1
  private moon!: Phaser.GameObjects.Image
  private readonly aliens = new Map<number, ShownAlien>()
  private readonly defenders = new Map<string, ShownDefender>()
  private readonly gates: Phaser.GameObjects.Image[] = []
  private readonly sideNames: SideName[] = []
  private sides!: Phaser.GameObjects.Graphics
  private sidesFor = ''
  private energy!: Phaser.GameObjects.Graphics
  private front!: Phaser.GameObjects.Graphics
  private readonly jammed: SeenDefender[] = []
  private bursts: (Burst & { at: number })[] = []
  private waveAt = -Infinity
  private lastPictureAt = performance.now()

  constructor(
    private readonly watch: AlarmWatch,
    private readonly players: () => ReadonlyMap<string, RoomPlayer>,
    private readonly onReady: () => void,
  ) {
    super('alarm')
  }

  create() {
    this.moon = this.add
      .image(MIDDLE.x, 0, this.moonTexture())
      .setOrigin(0.5, 0)
      .setDepth(FLAT - 1)
    this.standing('reactor', REACTOR, drawReactor)
    this.standing('crystal', CRYSTAL, (paint) => CRYSTAL.draw(paint, P.full, 0))
    this.standing('glow', { width: 48, height: 52 }, drawGlow)
    this.add
      .image(MIDDLE.x, MIDDLE.y + 8, 'reactor')
      .setOrigin(0.5, 1)
      .setDepth(MIDDLE.y + 8)
    this.energy = pictureGraphics(this).setDepth(MIDDLE.y + 8.5)
    this.sides = pictureGraphics(this).setDepth(FLAT)
    this.front = pictureGraphics(this).setDepth(LASERS_DEPTH)
    this.onReady()
  }

  arrange() {
    const camera = this.cameras.main
    const { width, height } = this.scale
    camera.setViewport(0, 0, width, height)
    const spread = spreadIn({ width, height }, FIELD)
    camera.setZoom(Math.min(width / (FIELD.width * spread), height / FIELD.height))
    camera.centerOn(FIELD.width / 2, FIELD.height / 2)
    this.sidesFor = ''
    this.watch.isSpread(spread)
    if (spread !== this.spread) {
      const before = this.moon.texture.key
      this.spread = spread
      this.moon.setTexture(this.moonTexture())
      this.textures.remove(before)
    }
  }

  /** From left to right on the spread field; from top to bottom it is as in the rules. */
  private across(x: number) {
    return spreadOut(x, this.spread, FIELD)
  }

  private moonTexture() {
    const { spread } = this
    const name = `moon ${spread}`
    this.texture(name, Math.round(FIELD.width * spread), FIELD.height, 0, 0, (paint) =>
      drawMoon(paint, FIELD, MIDDLE, spread),
    )
    return name
  }

  update() {
    const now = performance.now()
    const millis = now - this.lastPictureAt
    this.lastPictureAt = now
    this.watch.advance()
    const aliens = this.watch.aliens()
    const defenders = this.watch.defenders()
    this.showSides()
    this.showCrystals()
    this.showGates(now)
    this.showEnergy()
    this.showDefenders(defenders, millis)
    this.spreadNames()
    this.front.clear()
    const lasers = defenders.map((defender) => this.showLaser(defender, aliens, now))
    this.showJams(now)
    this.showAliens(aliens, new Set(lasers.map((end) => end?.hit)), now)
    this.showBursts(now)
  }

  shockWave() {
    this.waveAt = performance.now()
    this.cameras.main.shake(250, 0.006)
  }

  private texture(
    name: string,
    width: number,
    height: number,
    left: number,
    top: number,
    draw: (paint: Paint) => void,
  ) {
    paintTexture(this, name, { width, height }, (paint) =>
      draw((x, y, ...rest) => paint(x + left, y + top, ...rest)),
    )
  }

  /** A texture of something drawn around the middle of its lower edge. */
  private standing(
    name: string,
    { width, height }: { width: number; height: number },
    draw: (paint: Paint) => void,
  ) {
    this.texture(name, width, height, width / 2, height, draw)
  }

  private text(content: string, colour: string) {
    const density = globalThis.devicePixelRatio || 1
    const size = 16 * (this.cameras.main.zoom / density)
    return this.add
      .text(0, 0, content, { ...pictureWriting(), color: colour })
      .setResolution(4)
      .setStroke(P.textEdge, 4)
      .setOrigin(0.5)
      .setDepth(TEXT_DEPTH)
      .setScale(Math.max(1, LEAST_TEXT / size))
  }

  private showSides() {
    const sides = this.watch.sides()
    const me = this.watch.me()
    const key = JSON.stringify([sides, me])
    if (key === this.sidesFor) {
      return
    }
    this.sidesFor = key
    this.sides.clear()
    this.sideNames.splice(0).forEach(({ text, crystal }) => {
      text.destroy()
      crystal.destroy()
    })
    const attacks = sides.some(({ nickname }) => nickname === me)
    for (const { nickname, colour, section } of sides) {
      const mine = nickname === me
      const plain = attackerColour(colour)
      const thick = mine ? 9 : 5
      this.sides.fillStyle(numberOf(attacks && !mine ? dimmed(plain) : plain), 1)
      for (let edge = section.from + 4; edge < section.to - 4; edge += SIDE_STEP) {
        const { x, y } = edgePlace(edge)
        const upright = x === 0 || x === FIELD.width
        const wide = 6 * this.spread
        const left = this.across(x) - (x === FIELD.width ? thick : 0)
        const top = y === FIELD.height ? y - thick : y
        if (upright) {
          this.sides.fillRect(left, y - 3, thick, 6)
        } else {
          this.sides.fillRect(this.across(x) - wide / 2, top, wide, thick)
        }
      }
      const middle = edgePlace(Math.round((section.from + section.to) / 2))
      const label = mine ? 'Du' : nickname
      this.sideNames.push({
        nickname,
        label,
        place: middle,
        text: this.text(label, plain),
        crystal: this.add.image(0, 0, 'crystal').setDepth(TEXT_DEPTH),
      })
    }
  }

  /** The money of each attacker behind the name, so that it is in sight on every screen. */
  private showCrystals() {
    for (const { nickname, label, place, text, crystal } of this.sideNames) {
      const content = `${label} ${this.watch.crystalsOf(nickname)}`
      if (text.text !== content) {
        text.setText(content)
      }
      crystal.setScale(text.scale * 0.75)
      const width = text.displayWidth + crystal.displayWidth
      const { x, y } = sideNamePlace(place, width, this.spread)
      text.setPosition(x - crystal.displayWidth / 2, y)
      crystal.setPosition(x + text.displayWidth / 2, y)
    }
  }

  private showGates(now: number) {
    const gates = this.watch.isPlayed() ? this.watch.gates() : []
    while (this.gates.length < gates.length) {
      this.gates.push(this.add.image(0, 0, 'glow').setOrigin(0.5, 1))
    }
    const picture = Math.floor(now / WALK_MILLIS) % 2 === 0 ? 0 : 1
    this.gates.forEach((image, index) => {
      const gate = gates[index]
      image.setVisible(gate !== undefined)
      if (gate) {
        const colour = attackerColour(gate.colour)
        const name = `gate ${colour} ${picture}`
        this.standing(name, GATE, (paint) => drawGate(paint, colour, picture))
        const { x, y } = edgePlace(gate.edge)
        const upper = Math.min(FIELD.height - 4, Math.max(GATE.height + 4, y + GATE.height / 2))
        image
          .setTexture(name)
          .setPosition(
            Math.min(this.across(FIELD.width) - 16, Math.max(this.across(0) + 16, this.across(x))),
            upper,
          )
          .setDepth(FLAT + 1)
      }
    })
  }

  private showEnergy() {
    const left = this.watch.left()
    const high = Math.round((REACTOR.coreHeight * left) / 100)
    const foot = MIDDLE.y - 2
    const colour = numberOf(energyColour(left))
    this.energy.clear()
    this.energy.fillStyle(colour, 0.12).fillRect(MIDDLE.x - 24, foot - 48, 48, 56)
    this.energy.fillStyle(colour, 1).fillRect(MIDDLE.x - 9, foot - high, 18, high)
    if (high > 6) {
      this.energy
        .fillStyle(numberOf(P.white), 0.55)
        .fillRect(MIDDLE.x - 7, foot - high + 2, 3, high - 4)
    }
  }

  private showDefenders(defenders: SeenDefender[], millis: number) {
    for (const [nickname, { image, gun, name }] of this.defenders) {
      if (!defenders.some((defender) => defender.nickname === nickname)) {
        ;[image, gun, name].forEach((part) => part.destroy())
        this.defenders.delete(nickname)
      }
    }
    for (const defender of defenders) {
      const { nickname, y } = defender
      const x = this.across(defender.x)
      const mine = nickname === this.watch.me()
      const shown = this.defenders.get(nickname) ?? this.newDefender(defender, mine)
      if (!shown) {
        continue
      }
      const wanted = (defender.angle * Math.PI) / 180
      const turn = Math.atan2(Math.sin(wanted - shown.angle), Math.cos(wanted - shown.angle))
      shown.angle += turn * (mine ? 1 : Math.min(1, millis / TURN_MILLIS))
      const pointed = this.pointed(shown.angle)
      const upwards = Math.sin(pointed) < -0.5
      shown.gun
        .setPosition(x, y - LASER_HEIGHT)
        .setRotation(pointed)
        .setFlipY(Math.cos(pointed) < 0)
        .setDepth(y + (upwards ? -0.5 : 0.5))
        .setTint(numberOf(defender.jammed ? P.night : defender.hot ? P.empty : P.white))
      shown.image.setPosition(x, y).setDepth(y)
      if (defender.jammed) {
        this.jammed.push(defender)
      }
    }
  }

  /** Which way an angle of the rules points on the spread field. */
  private pointed(angle: number) {
    return Math.atan2(Math.sin(angle), Math.cos(angle) * this.spread)
  }

  /** Names that would cover each other, on the station or at the edge, go above each other. */
  private spreadNames() {
    this.defenders.forEach(({ name, image }) => name.setPosition(image.x, image.y - NAME_ABOVE))
    const names = [
      ...[...this.defenders.values()].map(({ name }) => ({ name, crystal: undefined })),
      ...this.sideNames.map(({ text, crystal }) => ({ name: text, crystal })),
    ]
    const lifts = liftedNames(
      names.map(({ name, crystal }) => ({
        x: name.x + (crystal?.displayWidth ?? 0) / 2,
        y: name.y,
        width: name.displayWidth + (crystal?.displayWidth ?? 0),
        height: name.displayHeight,
      })),
    )
    names.forEach(({ name, crystal }, index) => {
      name.setY(name.y - lifts[index])
      crystal?.setY(name.y)
    })
  }

  private newDefender({ nickname, x, y, angle }: SeenDefender, mine: boolean) {
    const player = this.players().get(nickname)
    if (!player) {
      return undefined
    }
    this.standing(`figure ${nickname}`, FIGURE, (paint) =>
      drawWalker(
        (left, top, width, height, colour) =>
          paint(left - FIGURE.width / 2, top - FIGURE.height, width, height, colour),
        player,
        0,
      ),
    )
    const laser = LASERS[player.team]
    this.texture(`gun ${player.team}`, GUN.width, GUN.height, 0, 0, (paint) =>
      drawGun(paint, laser),
    )
    const name = this.text(mine ? 'Du' : nickname, mine ? P.selected : P.text).setPosition(
      x,
      y - NAME_ABOVE,
    )
    const shown: ShownDefender = {
      image: this.add.image(x, y, `figure ${nickname}`).setOrigin(0.5, 1),
      gun: this.add
        .image(x, y - LASER_HEIGHT, `gun ${player.team}`)
        .setOrigin(GUN.grip.x / GUN.width, GUN.grip.y / GUN.height),
      name,
      angle: (angle * Math.PI) / 180,
    }
    this.defenders.set(nickname, shown)
    return shown
  }

  private showLaser(
    defender: SeenDefender,
    aliens: SeenAlien[],
    now: number,
  ): LaserEnd | undefined {
    const shown = this.defenders.get(defender.nickname)
    if (!defender.shoots || !shown || !this.watch.isPlayed()) {
      return undefined
    }
    const ruled = laserEnd(defender, (shown.angle * 180) / Math.PI, aliens)
    const end = { ...ruled, x: this.across(ruled.x) }
    const pointed = this.pointed(shown.angle)
    const fromX = this.across(defender.x) + Math.cos(pointed) * GUN_LENGTH
    const fromY = defender.y - LASER_HEIGHT + Math.sin(pointed) * GUN_LENGTH
    const colour = numberOf(LASERS[this.watch.defendingTeam()])
    const flicker = Math.floor(now / 50) % 2
    this.front.lineStyle(8, colour, 0.25 + flicker * 0.1).lineBetween(fromX, fromY, end.x, end.y)
    this.front.lineStyle(4, colour, 1).lineBetween(fromX, fromY, end.x, end.y)
    this.front.lineStyle(1.5, numberOf(P.white), 1).lineBetween(fromX, fromY, end.x, end.y)
    if (end.hit !== undefined) {
      const far = 6 + flicker * 3
      this.front.fillStyle(numberOf(P.spark), 1)
      for (let spark = 0; spark < 8; spark += 1) {
        const angle = (spark * Math.PI) / 4
        this.front.fillRect(
          Math.round(end.x + Math.cos(angle) * far) - 1,
          Math.round(end.y + Math.sin(angle) * far) - 1,
          3,
          3,
        )
      }
      this.front.fillStyle(numberOf(P.white), 1).fillRect(end.x - 3, end.y - 3, 6, 6)
    }
    return end
  }

  /** Sparks around a laser that is switched off. */
  private showJams(now: number) {
    for (const { x, y } of this.jammed.splice(0)) {
      const turn = Math.floor(now / 90)
      for (let spark = 0; spark < 6; spark += 1) {
        const angle = ((spark * 2 + (turn % 2)) * Math.PI) / 6
        const far = 14 + ((spark + turn) % 3) * 3
        this.front
          .fillStyle(numberOf(spark % 2 ? P.spark : P.white), 1)
          .fillRect(
            this.across(x) + Math.cos(angle) * far - 2,
            y - LASER_HEIGHT + Math.sin(angle) * far - 2,
            4,
            4,
          )
      }
    }
  }

  private showAliens(aliens: SeenAlien[], hit: ReadonlySet<number | undefined>, now: number) {
    const seen = new Set(aliens.map(({ id }) => id))
    for (const [id, { image, glow }] of this.aliens) {
      if (!seen.has(id)) {
        image.destroy()
        glow.destroy()
        this.aliens.delete(id)
      }
    }
    const fast = this.watch.fastColours()
    const seesGhosts = this.watch.seesGhosts()
    for (const { id, kind, colour, x: ruled, y, health, hidden } of aliens) {
      const x = this.across(ruled)
      const plain = attackerColour(colour)
      const picture = Math.floor(now / WALK_MILLIS + id / 2) % 2 === 0 ? 0 : 1
      const texture = this.alienTexture(kind, plain, picture)
      let shown = this.aliens.get(id)
      if (!shown) {
        shown = {
          image: this.add.image(x, y, texture).setOrigin(0.5, 1),
          glow: this.add
            .image(x, y, 'glow')
            .setOrigin(0.5, 0.75)
            .setTint(numberOf(plain))
            .setDepth(FLAT + 2),
        }
        this.aliens.set(id, shown)
      }
      if (fast.has(colour) && !hidden) {
        this.showSpeed({ x, y }, plain, now + id * 40)
      }
      const seen = hidden ? (seesGhosts ? HALF_SEEN : HARDLY_SEEN) : 1
      const flash = hit.has(id) && Math.floor(now / 60) % 2 === 0
      shown.glow.setPosition(x, y).setAlpha(hidden ? 0 : 1)
      shown.image
        .setTexture(texture)
        .setPosition(x, y)
        .setDepth(y)
        .setAlpha(flash ? 0.55 : seen)
      if (health < 100) {
        const top = y - ALIEN_ART[kind].height - 5
        this.front.fillStyle(numberOf(P.ink), 1).fillRect(x - 11, top, 22, 4)
        this.front
          .fillStyle(numberOf(energyColour(health)), 1)
          .fillRect(x - 10, top + 1, (20 * health) / 100, 2)
      }
    }
  }

  /** Stripes behind an alien whose turbo runs. */
  private showSpeed({ x, y }: Point, colour: string, now: number) {
    const far = Math.max(1, Math.hypot(MIDDLE.x - x, MIDDLE.y - y))
    const back = { x: (x - MIDDLE.x) / far, y: (y - MIDDLE.y) / far }
    for (let stripe = 0; stripe < 3; stripe += 1) {
      const away = 16 + stripe * 7 + (Math.floor(now / 50) % 4)
      this.front
        .fillStyle(numberOf(stripe % 2 ? P.white : colour), 0.9 - stripe * 0.25)
        .fillRect(x + back.x * away - 2, y - 8 + back.y * away - 2, 4, 4)
    }
  }

  private alienTexture(kind: AlienKind, colour: string, picture: 0 | 1) {
    const name = `${kind} ${colour} ${picture}`
    const art = ALIEN_ART[kind]
    this.standing(name, art, (paint) => art.draw(paint, colour, picture))
    return name
  }

  private showBursts(now: number) {
    for (const burst of this.watch.takeBursts()) {
      this.bursts.push({ ...burst, at: now })
      if (burst.arrived) {
        this.cameras.main.shake(120, 0.004)
      }
    }
    this.bursts = this.bursts.filter(({ at }) => now - at < BURST_MILLIS)
    for (const { at, x, y, colour, arrived } of this.bursts) {
      const part = (now - at) / BURST_MILLIS
      const size = Math.max(2, 8 * (1 - part))
      for (let spark = 0; spark < 8; spark += 1) {
        const angle = (spark * Math.PI) / 4
        const far = 5 + part * 22
        this.front
          .fillStyle(numberOf(arrived ? P.empty : spark % 2 ? attackerColour(colour) : P.white), 1)
          .fillRect(
            this.across(x) + Math.cos(angle) * far - size / 2,
            y + Math.sin(angle) * far - size / 2,
            size,
            size,
          )
      }
    }
    const wave = (now - this.waveAt) / WAVE_MILLIS
    if (wave < 1) {
      this.front
        .lineStyle(10 * (1 - wave) + 2, numberOf(P.full), 1 - wave)
        .strokeEllipse(MIDDLE.x, MIDDLE.y, (180 + wave * 460) * this.spread, 130 + wave * 340)
    }
  }
}

/** Shows the field in the element and keeps it as large as the element allows. */
export function startAlarm(
  parent: HTMLElement,
  watch: AlarmWatch,
  players: () => ReadonlyMap<string, RoomPlayer>,
): AlarmGame {
  const scene = new AlarmScene(watch, players, () => {
    fit()
    resized.observe(parent)
  })
  const { game, fit } = phaserPicture(parent, scene, P.night, () => scene.arrange())
  const resized = new ResizeObserver(fit)
  return {
    shockWave: () => scene.shockWave(),
    stop: () => {
      resized.disconnect()
      game.destroy(true)
    },
  }
}
