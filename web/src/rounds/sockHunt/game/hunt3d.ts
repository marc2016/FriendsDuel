import type { Sock } from '@/generated/messages'
import { attackerColour } from '@/looks/alienAlarm/palette'
import { SOCKS, SOCK_HUNT_PALETTE as P, WANTED_BY } from '@/looks/sockHunt/palette'
import type { SockLook } from '@/looks/sockHunt/sockArt'
import { HOUSE, LAUNDRY, LINES, ROOFS, lineAt } from '@/looks/sockHunt/yardArt'
import { startField3d, tenth } from '@/looks/stage3d/fields'
import { drawnTogether, spreadIn, spreadOut } from '@/rounds/moving/spread'
import type { HuntGame } from './HuntGame'
import type { HuntWatch, Landed, Thrown } from './HuntWatch'
import { CAT, SCALE, YARD, placeOf, wholeYard, type Point } from './yard'

// The same times as in HuntGame.ts.
const PEG_MILLIS = 160
const FALL_MILLIS = 700
const NOTE_MILLIS = 900
const EASE_MILLIS = 90
const HANGING_IN_A_LINE = 21
const ROPE_STEP = 8

type Falling = { sock: Sock; at: number; from: Point }
type Note = { text: string; colour: string; high: number; at: number; from: Point }

function sceneryFor(spread: number, empty: boolean) {
  const across = (x: number) => spreadOut(x, spread, YARD)
  const left = across(0)
  const right = across(YARD.width)
  return {
    left,
    right,
    height: YARD.height,
    cat: { x: across(CAT.x), y: CAT.y },
    roofs: ROOFS.map(([x, width, high, colour]) => ({
      x: across(x),
      width: width * spread,
      high,
      colour,
    })),
    // The ropes reach the houses on both sides, which keep their width.
    ropes: LINES.map((line) => {
      const steps = Math.ceil((right - left - 2 * HOUSE) / ROPE_STEP)
      return Array.from({ length: steps + 1 }, (_, step) => {
        const x = Math.min(right - HOUSE, left + HOUSE + step * ROPE_STEP)
        return [x, lineAt(line, drawnTogether(x, spread, YARD))]
      })
    }),
    laundry: empty
      ? []
      : LAUNDRY.flatMap((pieces, index) =>
          pieces.map(([x, colour, width, high]) => ({
            x: across(x),
            y: lineAt(LINES[index], x),
            colour,
            width,
            high,
          })),
        ),
  }
}

const looks = ({ colour, dotted }: SockLook) => ({ ...SOCKS[colour], dotted })

/** Shows the whole yard in the 3D show, with the same functions as `startHunt` of HuntGame.ts. */
export function startHunt(parent: HTMLElement, watch: HuntWatch): HuntGame {
  let spread = 1
  let scenery = { name: '', yard: {} }
  let pegs: (Thrown & { at: number })[] = []
  let landing: (Landed & { at: number })[] = []
  let falling: Falling[] = []
  let notes: Note[] = []
  const shown = new Map<string, Point>()
  const across = (x: number) => tenth(spreadOut(x, spread, YARD))
  const isEmpty = () => watch.phase() === 'result' || watch.phase() === 'over'

  /** What a throw did shows when its peg arrives. */
  const showLanded = (now: number) => {
    landing.push(...watch.takeLanded().map((landed) => ({ ...landed, at: now })))
    const due = landing.filter(({ at }) => now - at >= PEG_MILLIS)
    landing = landing.filter(({ at }) => now - at < PEG_MILLIS)
    for (const { sock: id, points, pair, time, x, y } of due) {
      if (id !== null) {
        const sock = watch.sock(id)
        falling.push({ sock, at: now, from: placeOf(sock, time) })
      }
      if (points !== 0) {
        notes.push({
          text: points > 0 ? `${pair ? 'Paar! ' : ''}+${points}` : `−${-points}`,
          colour: points > 0 ? P.gold : P.bad,
          high: pair ? 26 : 20,
          at: now,
          from: { x, y: y - 24 },
        })
      }
    }
    falling = falling.filter(({ at }) => now - at < FALL_MILLIS)
    notes = notes.filter(({ at }) => now - at < NOTE_MILLIS)
  }

  /** The crosshairs of the others glide to where they were last told to be. */
  const crosshairs = (millis: number) => {
    const aims = ['ready', 'playing'].includes(watch.phase()) ? watch.crosshairs() : []
    for (const nickname of shown.keys()) {
      if (!aims.some((aim) => aim.nickname === nickname)) {
        shown.delete(nickname)
      }
    }
    return aims.map(({ nickname, colour, mine, point }) => {
      const before = shown.get(nickname) ?? point
      const part = mine ? 1 : Math.min(1, millis / EASE_MILLIS)
      const at = {
        x: before.x + (point.x - before.x) * part,
        y: before.y + (point.y - before.y) * part,
      }
      shown.set(nickname, at)
      return {
        x: across(at.x),
        y: tenth(at.y),
        colour: attackerColour(colour),
        name: mine ? '' : nickname,
        faint: !mine && watch.me() !== null,
      }
    })
  }

  const hung = () =>
    watch
      .hanging()
      .slice(0, HANGING_IN_A_LINE * LINES.length)
      .map((sock, index) => {
        const x = 100 + (index % HANGING_IN_A_LINE) * 14
        const y = lineAt(LINES[Math.floor(index / HANGING_IN_A_LINE)], x) + 10
        return { ...looks(sock), x: across(x), y, scale: 1, leftwards: false, part: 0 }
      })

  const stop = startField3d({
    element: parent,
    game: 'sockHunt',
    scenery: () => scenery.yard,
    picture: (size, millis) => {
      const now = performance.now()
      watch.advance(Math.min(100, millis))
      spread = spreadIn(size, YARD)
      const name = `${spread} ${isEmpty()}`
      if (name !== scenery.name) {
        scenery = { name, yard: sceneryFor(spread, isEmpty()) }
      }
      pegs.push(...watch.takeThrown().map((peg) => ({ ...peg, at: now })))
      pegs = pegs.filter(({ at }) => now - at < PEG_MILLIS)
      showLanded(now)
      const time = watch.time()
      const { left, top, scale } = wholeYard(size)
      const high = size.height / scale
      return {
        windows: [{ seen: [left + size.width / scale / 2, top + high / 2, high] }],
        pixel: 1 / scale,
        catAwake: watch.isCatAwake(),
        socks: watch.flying().map((sock) => {
          const { x, y } = placeOf(sock, time)
          return {
            ...looks(sock),
            x: across(x),
            y: tenth(y),
            scale: SCALE[sock.distance],
            leftwards: sock.leftwards,
            flown: Math.round(time - sock.start),
            wanted: watch.wantedBy(sock).map((team) => WANTED_BY[team]),
          }
        }),
        caught: [
          ...falling.map(({ sock, at, from }) => {
            const part = (now - at) / FALL_MILLIS
            return {
              ...looks(sock),
              x: across(from.x),
              y: tenth(from.y - 40 * part + 190 * part * part),
              scale: SCALE[sock.distance],
              leftwards: sock.leftwards,
              part,
            }
          }),
          ...(isEmpty() ? hung() : []),
        ],
        pegs: pegs.map(({ at, point }) => ({
          x: across(point.x),
          y: point.y,
          part: (now - at) / PEG_MILLIS,
        })),
        crosshairs: crosshairs(millis),
        notes: notes.map(({ at, from, ...note }) => ({
          ...note,
          x: across(from.x),
          y: tenth(from.y),
          part: (now - at) / NOTE_MILLIS,
        })),
      }
    },
  })
  return {
    pointAt: (x, y) => {
      const { left, top, scale } = wholeYard({
        width: parent.clientWidth,
        height: parent.clientHeight,
      })
      return { x: drawnTogether(left + x / scale, spread, YARD), y: top + y / scale }
    },
    // Only a phone shows a part of the yard, and it never shows the 3D show.
    lookAround: () => undefined,
    stop,
  }
}
