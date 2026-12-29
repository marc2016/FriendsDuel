// The city of Trickfilm: the same skyline as in Pixel (skyline/skyline.ts), built from plump houses
// with round roofs. This file only measures; SoftSkyline.tsx paints. All lengths are in units of
// which 900 fill the height of the window, so a wide window shows more city, not larger houses.

export const CITY_HEIGHT = 900
export const SHORE = 756

export type House = { path: string; colour: number }
export type HouseRow = {
  houses: House[]
  /** The masts on the roofs, as one path of lines. */
  masts: string
  /** The windows of each colour as one path; `dark` are the ones without light. */
  lit: string[]
  dark: string
  /** Lit windows that go off now and then, in groups that take turns. */
  restless: string[]
  beacons: { x: number; y: number }[]
}
export type City = {
  width: number
  /** Taller than wide, as on a phone. */
  tall: boolean
  stars: { x: number; y: number; radius: number }[]
  far: HouseRow
  middle: HouseRow
  near: HouseRow
}

type RowPlan = {
  lowest: number
  highest: number
  narrowest: number
  widest: number
  /** How many colours the houses take turns in. */
  colours: number
  /** Tall houses at the edges and low ones in the middle, where the page stands. */
  valley: boolean
  windows?: {
    across: number
    down: number
    width: number
    height: number
    colours: number
    /** Only the front row: whatever moves lies in front of the whole city. */
    restless?: boolean
  }
}

const RESTLESS_GROUPS = 3

function randomFrom(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

const round = (value: number) => Math.round(value * 10) / 10

function roundedRect(x: number, y: number, width: number, height: number, radius: number) {
  const across = round(width - 2 * radius)
  const down = round(height - 2 * radius)
  const corner = (dx: number, dy: number) => `a${radius} ${radius} 0 0 1 ${dx} ${dy}`
  return (
    `M${round(x + radius)} ${round(y)}h${across}${corner(radius, radius)}v${down}` +
    `${corner(-radius, radius)}h${-across}${corner(-radius, -radius)}v${-down}${corner(radius, -radius)}z`
  )
}

/** A house from below the shore up to `top`, with one of four round roofs. */
function housePath(kind: number, x: number, top: number, width: number) {
  const right = x + width
  const foot = SHORE + 4
  if (kind < 0.25) {
    const radius = width / 2
    return `M${x} ${foot}V${round(top + radius)}a${radius} ${radius} 0 0 1 ${width} 0V${foot}z`
  }
  const corner = Math.min(18, width / 4)
  const box =
    `M${x} ${foot}V${top + corner}q0 ${-corner} ${corner} ${-corner}` +
    `H${right - corner}q${corner} 0 ${corner} ${corner}V${foot}z`
  if (kind < 0.5) {
    const inset = round(width * 0.2)
    return box + roundedRect(x + inset, top - 26, width - 2 * inset, 50, 12)
  }
  if (kind < 0.65) {
    const inset = round(width * 0.24)
    const half = round(width / 2 - inset)
    return `${box}M${x + inset} ${top + 4}a${half} ${half} 0 0 1 ${2 * half} 0z`
  }
  return box
}

function rowOf(random: () => number, width: number, plan: RowPlan): HouseRow {
  const row: HouseRow = {
    houses: [],
    masts: '',
    lit: Array.from({ length: plan.windows?.colours ?? 0 }, () => ''),
    dark: '',
    restless: Array.from({ length: RESTLESS_GROUPS }, () => ''),
    beacons: [],
  }
  let x = -12
  let colour = 0
  while (x < width) {
    const houseWidth = Math.round(plan.narrowest + random() * (plan.widest - plan.narrowest))
    const outside = Math.min(1, Math.abs((x + houseWidth / 2) / width - 0.5) * 2)
    const rise = plan.valley ? 0.12 + 0.88 * outside ** 1.7 : 1
    const top = Math.round(
      SHORE - (plan.lowest + (plan.highest - plan.lowest) * rise) * (0.72 + random() * 0.28),
    )
    const kind = random()
    // Never twice the same colour side by side, so that every house keeps its outline.
    colour = (colour + 1 + Math.floor(random() * (plan.colours - 1))) % plan.colours
    row.houses.push({ path: housePath(kind, x, top, houseWidth), colour })
    if (kind >= 0.65 && kind < 0.85) {
      const mast = Math.round(x + houseWidth / 2)
      row.masts += `M${mast} ${top + 4}v-34`
      row.beacons.push({ x: mast, y: top - 32 })
    }
    if (plan.windows) lightWindows(random, row, plan.windows, kind, x, top, houseWidth)
    x += houseWidth - 2 + (random() < 0.25 ? 6 : 0)
  }
  return row
}

function lightWindows(
  random: () => number,
  row: HouseRow,
  windows: NonNullable<RowPlan['windows']>,
  kind: number,
  houseX: number,
  top: number,
  houseWidth: number,
) {
  const { across, down, width, height, colours, restless } = windows
  const columns = Math.max(1, Math.floor((houseWidth - 16 - width) / across) + 1)
  const left = houseX + (houseWidth - (columns - 1) * across - width) / 2
  const first = top + (kind < 0.25 ? houseWidth / 2 : 22)
  for (let y = first; y < SHORE - height - 8; y += down)
    for (let column = 0; column < columns; column++) {
      const pane = roundedRect(left + column * across, y, width, height, width / 3)
      const luck = random()
      if (luck < 0.44) row.lit[Math.floor(random() ** 1.6 * colours)] += pane
      else if (restless && luck < 0.52) row.restless[Math.floor(random() * RESTLESS_GROUPS)] += pane
      row.dark += luck < 0.44 ? '' : pane
    }
}

/** The city for a window as wide as `width` units; the same width always gives the same city. */
export function cityOf(width: number): City {
  const random = randomFrom(23)
  const tall = width < CITY_HEIGHT
  return {
    width,
    tall,
    stars: Array.from({ length: Math.round(width / 16) }, () => ({
      x: Math.round(random() * width),
      y: Math.round(random() ** 1.3 * 400),
      radius: round(1.2 + random() ** 3 * 2.6),
    })),
    far: rowOf(random, width, {
      lowest: 120,
      highest: 300,
      narrowest: 34,
      widest: 70,
      colours: 2,
      valley: false,
    }),
    middle: rowOf(random, width, {
      lowest: 70,
      highest: 460,
      narrowest: 52,
      widest: 92,
      colours: 3,
      valley: true,
      windows: { across: 17, down: 24, width: 7, height: 11, colours: 2 },
    }),
    near: rowOf(random, width, {
      lowest: 30,
      highest: tall ? 470 : 640,
      narrowest: 92,
      widest: 146,
      colours: 4,
      valley: true,
      windows: { across: 27, down: 34, width: 13, height: 18, colours: 4, restless: true },
    }),
  }
}
