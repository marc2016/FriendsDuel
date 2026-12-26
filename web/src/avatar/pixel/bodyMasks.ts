import type { AvatarBuild, AvatarTop } from '@/generated/messages'
import { GRID_WIDTH, mirrored, rectangle, type Mask } from './grid'

export const BODY_WIDTHS: Record<Exclude<AvatarBuild, 'ROBOT'>, number> = {
  SLIM: 12,
  MEDIUM: 14,
  STURDY: 16,
  ROUND: 20,
}

export const BODY_TOP = 21
export const BODY_BOTTOM = 36

export function leftOfBody(width: number) {
  return GRID_WIDTH / 2 - width / 2
}

// The body is a plain rectangle in the colour of the top, as wide as the build says.
export function bodyMask(width: number): Mask {
  return rectangle(leftOfBody(width), BODY_TOP, width, BODY_BOTTOM - BODY_TOP + 1, 'T')
}

export function shadowMask(width: number): Mask {
  return rectangle(leftOfBody(width) - 2, 42, width + 4, 2, 'X')
}

const LIFTING_HANDS_TO = 10

const SHORT_SLEEVES: ReadonlySet<string> = new Set<AvatarTop>(['TEE', 'DUNGAREES'])

function sleeveRows(top: string, length: number, sleeve: number, hand: number, cuff: boolean) {
  const sleeveLength = SHORT_SLEEVES.has(top) ? sleeve : length - hand
  return Array.from({ length }, (_, row) => {
    if (row >= sleeveLength) {
      return 'S'
    }
    return cuff && row === sleeveLength - 1 ? 't' : 'T'
  })
}

// A hanging arm is four pixels wide; its inner column lies under the outline of the body.
export function hangingArms(width: number, top: string): Mask[] {
  const left = leftOfBody(width)
  const rows = sleeveRows(top, 13, 4, 4, top === 'SWEATER').map((role) => role.repeat(4))
  const arm = { x: left - 3, y: 22, rows }
  return [arm, mirrored(arm)]
}

// A raised arm stands beside the head with the hand up, joined to the shoulder.
export function raisedArms(width: number, top: string): Mask[] {
  const left = leftOfBody(width)
  const x = Math.min(left - 3, 5)
  const roles = sleeveRows(top, 17, 7, 4, top === 'SWEATER').reverse()
  const rows = roles.map((role, row) => {
    const shoulder = row >= 13 ? role.repeat(left - x - 3) : '.'.repeat(left - x - 3)
    return role.repeat(4) + shoulder
  })
  const arm = { x, y: 8, rows }
  return [arm, mirrored(arm)]
}

// Arms that lift something above the head: the hands reach inwards to column 10 and its mirror.
export function liftingArms(width: number, top: string): Mask[] {
  const left = leftOfBody(width)
  const x = Math.min(left - 3, 5)
  const roles = sleeveRows(top, 25, 7, 4, top === 'SWEATER').reverse()
  const rows = roles.map((role, row) => {
    if (row < 4) return role.repeat(LIFTING_HANDS_TO - x + 1)
    return role.repeat(row >= 21 ? left - x + 1 : 4)
  })
  const arm = { x, y: 0, rows }
  return [arm, mirrored(arm)]
}

// The pattern of each top, painted over the inside of the body (below the scarf).
export function topPattern(top: string, width: number): Mask | undefined {
  const left = leftOfBody(width) + 1
  const inside = width - 2
  const middle = (rows: string[]) =>
    rows.map((row) => row.padStart((inside + row.length) / 2, '.').padEnd(inside, '.'))
  switch (top) {
    case 'TEE':
      return undefined
    case 'HOODIE':
      return {
        x: left,
        y: 25,
        rows: middle([
          'W..W',
          'W..W',
          'W..W',
          '....',
          '....',
          'OOOOOOOO',
          'OttttttO',
          'OttttttO',
          'OOOOOOOO',
        ]),
      }
    case 'STRIPES':
      return {
        x: left,
        y: 26,
        rows: Array.from({ length: 9 }, (_, row) => (row % 4 < 2 ? 'O' : '.').repeat(inside)),
      }
    case 'DUNGAREES':
      return {
        x: left,
        y: 25,
        rows: [
          ...middle(['D....D', 'D....D', 'DWDDWD', 'DDDDDD', 'DDDDDD']),
          ...Array.from({ length: 6 }, () => 'D'.repeat(inside)),
        ],
      }
    case 'JACKET':
      return {
        x: left,
        y: 25,
        rows: [
          ...middle(['tt..O..tt', 'tt..O..tt', '....O....']),
          ...Array.from({ length: 8 }, () => middle(['O'])[0]),
        ],
      }
    case 'SWEATER':
      return {
        x: left,
        y: 33,
        rows: ['tT', 'tT', 'tT'].map((pair) => pair.repeat(inside / 2)),
      }
    default:
      return undefined
  }
}
