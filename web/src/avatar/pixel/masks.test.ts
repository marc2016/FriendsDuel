import type { AvatarBuild, AvatarTop } from '@/generated/messages'
import { BUILDS, HAIRS, TOPS } from '../parts'
import { bodyMask, hangingArms, raisedArms, shadowMask, topPattern } from './bodyMasks'
import { FACES } from './faces'
import { GRID_HEIGHT, GRID_WIDTH, type Mask } from './grid'
import { BEARD, FRECKLES, GLASS_FRAMES, HAIR_MASKS, HEAD, LEGS, SCARF, SUNGLASSES } from './masks'

const ROLES = /^[.OSHTKCDPBWZYQJVNULGEMIARFXhtsk]+$/

const builds = Object.keys(BUILDS) as AvatarBuild[]
const tops = Object.keys(TOPS) as AvatarTop[]

const MASKS: [string, Mask][] = [
  ['head', HEAD],
  ['scarf', SCARF],
  ['beard', BEARD],
  ['freckles', FRECKLES],
  ['sunglasses', SUNGLASSES],
  ...LEGS.map((leg, side): [string, Mask] => [`leg ${side}`, leg]),
  ...GLASS_FRAMES.map((glass, side): [string, Mask] => [`glass ${side}`, glass]),
  ...Object.entries(FACES).map(([mood, face]): [string, Mask] => [`face ${mood}`, face]),
  ...Object.entries(HAIR_MASKS).flatMap(([hair, { behind, front }]) => [
    ...(behind ? [[`${hair} behind`, behind] as [string, Mask]] : []),
    ...(front ? [[`${hair} in front`, front] as [string, Mask]] : []),
  ]),
  ...builds.flatMap((build, place) => {
    const width = [12, 14, 16, 20][place]
    return [
      [`${build} body`, bodyMask(width)],
      [`${build} shadow`, shadowMask(width)],
      ...tops.flatMap((top) => [
        ...hangingArms(width, top).map((arm) => [`${build} ${top} arm`, arm]),
        ...raisedArms(width, top).map((arm) => [`${build} ${top} raised arm`, arm]),
        ...[topPattern(top, width)].filter(Boolean).map((pattern) => [`${build} ${top}`, pattern]),
      ]),
    ] as [string, Mask][]
  }),
]

function isRectangle({ rows }: Mask) {
  return rows.every((row) => !row.includes('.') && row.length === rows[0].length)
}

describe('pixel masks', () => {
  it.each(MASKS)(
    '%s has rows of one length, known roles only, and lies inside the grid',
    (_, mask) => {
      const width = mask.rows[0].length
      expect(mask.rows.every((row) => row.length === width)).toBe(true)
      expect(mask.rows.every((row) => ROLES.test(row))).toBe(true)
      expect(Number.isInteger(mask.x) && Number.isInteger(mask.y)).toBe(true)
      expect(mask.x).toBeGreaterThanOrEqual(0)
      expect(mask.y).toBeGreaterThanOrEqual(0)
      expect(mask.x + width).toBeLessThanOrEqual(GRID_WIDTH)
      expect(mask.y + mask.rows.length).toBeLessThanOrEqual(GRID_HEIGHT)
    },
  )

  it('draws head, scarf, each glass and every body as a plain rectangle', () => {
    for (const mask of [HEAD, SCARF, ...GLASS_FRAMES, ...[12, 14, 16, 20].map(bodyMask)]) {
      expect(isRectangle(mask)).toBe(true)
    }
  })

  it('has a mask for every hairstyle and headwear but bald', () => {
    for (const hair of Object.keys(HAIRS)) {
      const { behind, front } = HAIR_MASKS[hair as keyof typeof HAIR_MASKS]
      expect(Boolean(behind || front), hair).toBe(hair !== 'BALD')
    }
  })

  it('keeps hair and headwear in front of the face above the brows', () => {
    for (const [hair, { front }] of Object.entries(HAIR_MASKS)) {
      if (!front) {
        continue
      }
      front.rows.forEach((row, line) =>
        [...row].forEach((role, column) => {
          const [x, y] = [front.x + column, front.y + line]
          if (role !== '.' && x >= 11 && x <= 20) {
            expect(y, `${hair} at ${x},${y}`).toBeLessThan(10)
          }
        }),
      )
    }
  })

  it('makes every build wider than the one before', () => {
    const widths = [12, 14, 16, 20].map((width) => bodyMask(width).rows[0].length)

    expect(widths).toEqual([...widths].sort((a, b) => a - b))
    expect(new Set(widths).size).toBe(4)
  })
})
