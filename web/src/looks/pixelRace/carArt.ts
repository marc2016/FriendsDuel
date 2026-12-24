import type { Extra } from '@/generated/messages'
import type { Paint } from '@/looks/hideAndSeekWorld/propArt'
import { shade } from '@/looks/towerDefensePalette'
import { PIXEL_RACE_PALETTE as P } from './palette'

type Picture = { width: number; height: number; rows: string[] }

function picture(rows: string[]): Picture {
  return { width: rows[0].length, height: rows.length, rows }
}

function draw(paint: Paint, { rows }: Picture, size: number, colours: Record<string, string>) {
  rows.forEach((row, y) =>
    [...row].forEach((letter, x) => {
      if (letter !== '.') {
        paint(x * size, y * size, size, size, colours[letter])
      }
    }),
  )
}

// Seen from above, driving to the right.
const CAR_ROWS = picture([
  '..KKK...KKK..',
  '.KCCCCCCCCCK.',
  'KTDCCCGGCCLK.',
  'KTDCHHGGCCCCK',
  'KTDCHHGGCCCCK',
  'KTDCCCGGCCLK.',
  '.KCCCCCCCCCK.',
  '..KKK...KKK..',
])

export const CAR = { width: 26, height: 16 }

export function drawCar(paint: Paint, colour: string) {
  draw(paint, CAR_ROWS, 2, {
    K: P.ink,
    C: colour,
    D: shade(colour, -0.35),
    H: shade(colour, 0.45),
    G: P.glass,
    L: P.light,
    T: P.tail,
  })
}

const OIL_ROWS = picture([
  '....KKKKK.....',
  '..KKKKKKKKK...',
  '.KKKSSKKKKKKK.',
  'KKKKKKKKKKKKKK',
  'KKKKKKKKKGGKKK',
  '.KKKKKKKKKKKK.',
  '...KKKKKKKK...',
])

const BANANA_ROWS = picture([
  '.....KK.....',
  '....KBBK....',
  '....KYYK....',
  '...KYYYYK...',
  '.KKYYYYYYKK.',
  'KYYYKYYKYYYK',
  'KYYK.KK.KYYK',
  '.KK......KK.',
])

const TURBO_ROWS = picture([
  '......KKKKK.',
  '....KKWWWRK.',
  '...KWWGGWWK.',
  '.KKWWWGGWK..',
  'KRKWWWWWK...',
  'KRRKWWWK....',
  '.KKFKKKK....',
  '.KFFLK......',
  '..KKK.......',
])

const BUBBLE_ROWS = picture([
  '...BBBBB....',
  '.BB.....BB..',
  '.B.WW....B..',
  'B.WW......B.',
  'B.W.......B.',
  'B.........B.',
  'B.......W.B.',
  '.B.....W.B..',
  '.BB.....BB..',
  '...BBBBB....',
])

const EXTRA_ROWS: Record<Extra, Picture> = {
  OEL: OIL_ROWS,
  BANANE: BANANA_ROWS,
  TURBO: TURBO_ROWS,
  BLASE: BUBBLE_ROWS,
}

const COLOURS: Record<Extra, Record<string, string>> = {
  OEL: { K: P.oil, S: P.oilShine, G: P.oilGlint },
  BANANE: { K: P.ink, Y: P.banana, B: P.bananaDark },
  TURBO: { K: P.ink, W: P.kerbLight, R: P.kerb, G: P.glass, F: P.flame, L: P.flameLight },
  BLASE: { B: P.bubble, W: P.white },
}

export function extraSize(extra: Extra) {
  const { width, height } = EXTRA_ROWS[extra]
  return { width: width * 2, height: height * 2 }
}

export function drawExtra(paint: Paint, extra: Extra) {
  draw(paint, EXTRA_ROWS[extra], 2, COLOURS[extra])
}

export const BOX = { width: 14, height: 14 }

const BOX_ROWS = picture([
  'KKKKKKKKKKKKKK',
  'KYYYYYYYYYYYYK',
  'KYYYKKKKKKYYYK',
  'KYYYKKKKKKYYYK',
  'KYYYYYYYKKYYYK',
  'KYYYYYYYKKYYYK',
  'KYYYYYKKKKYYYK',
  'KYYYYYKKKKYYYK',
  'KYYYYYKKYYYYYK',
  'KYYYYYYYYYYYYK',
  'KYYYYYKKYYYYYK',
  'KYYYYYKKYYYYYK',
  'KYYYYYYYYYYYYK',
  'KKKKKKKKKKKKKK',
])

export function drawBox(paint: Paint) {
  draw(paint, BOX_ROWS, 1, { K: P.ink, Y: P.box })
}
