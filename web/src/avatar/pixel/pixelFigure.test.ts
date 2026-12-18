import type { Avatar, AvatarBuild, AvatarExtra, AvatarHair, AvatarTop } from '@/generated/messages'
import type { AvatarMood } from '../AvatarFigure'
import {
  BUILDS,
  EXTRAS,
  FIXED_COLOURS,
  HAIR_COLOURS,
  HAIRS,
  SKINS,
  TOP_COLOURS,
  TOPS,
} from '../parts'
import { GRID_HEIGHT, GRID_WIDTH } from './grid'
import { figureLayers, pixelFigure, type PixelLayer } from './pixelFigure'
import { shadeOf } from './shade'

const BASE: Avatar = {
  build: 'MEDIUM',
  skin: 'TAN',
  hair: 'SHORT',
  hairColour: 'BROWN',
  top: 'HOODIE',
  topColour: 'BLUE',
  extras: [],
}

const MOODS: AvatarMood[] = ['idle', 'happy', 'shocked', 'sad']

// Every set of extras the server takes: at most three, never glasses and sunglasses together.
const ALLOWED_EXTRAS = (Object.keys(EXTRAS) as AvatarExtra[])
  .reduce<AvatarExtra[][]>((sets, extra) => [...sets, ...sets.map((set) => [...set, extra])], [[]])
  .filter((set) => set.length <= 3 && !(set.includes('GLASSES') && set.includes('SUNGLASSES')))

type Seen = { layer: number; role: string }

// What the eye sees after all layers are painted over each other: a later layer wins.
function seenPixels(layers: PixelLayer[]) {
  const seen = new Map<string, Seen>()
  layers.forEach(({ pixels }, layer) => {
    for (const { x, y, role } of pixels) {
      seen.set(`${x},${y}`, { layer, role })
    }
  })
  return seen
}

function problemsOf(avatar: Avatar, mood: AvatarMood) {
  const layers = figureLayers(avatar, mood)
  const seen = seenPixels(layers)
  const problems: string[] = []
  const layersOf = (testId: string) =>
    layers.flatMap((layer, index) => (layer.testId === testId ? [index] : []))
  const visible = (testId: string) =>
    layersOf(testId).some((index) =>
      layers[index].pixels.some(({ x, y }) => seen.get(`${x},${y}`)?.layer === index),
    )
  const fullyVisible = (index: number, keep: (role: string) => boolean = () => true) =>
    layers[index].pixels
      .filter(({ role }) => keep(role))
      .every(({ x, y, role }) => {
        const top = seen.get(`${x},${y}`)
        return top?.layer === index && top.role === role
      })

  for (const { testId, pixels } of layers) {
    for (const { x, y } of pixels) {
      if (!Number.isInteger(x) || !Number.isInteger(y)) {
        problems.push(`${testId} at ${x},${y} is not on the grid`)
      }
      if (x < 0 || y < 0 || x >= GRID_WIDTH || y >= GRID_HEIGHT) {
        problems.push(`${testId} at ${x},${y} sticks out of the grid`)
      }
    }
  }
  const parts = [
    'avatar-shadow',
    'avatar-foot',
    'avatar-arm',
    'avatar-body',
    'avatar-scarf',
    'avatar-head',
    'avatar-face',
    ...(avatar.hair === 'BALD' ? [] : ['avatar-hair']),
    ...avatar.extras.map((extra) => `avatar-extra-${extra}`),
  ]
  for (const part of parts) {
    if (!visible(part)) {
      problems.push(`${part} is hidden`)
    }
  }
  const [face] = layersOf('avatar-face')
  if (!fullyVisible(face, (role) => role === 'M' || role === 'I')) {
    problems.push('the mouth is covered')
  }
  if (!avatar.extras.includes('SUNGLASSES') && !fullyVisible(face, (role) => role === 'E')) {
    problems.push('the eyes are covered')
  }
  for (const glasses of layersOf('avatar-extra-GLASSES')) {
    if (!fullyVisible(glasses)) {
      problems.push('the glasses are covered')
    }
  }
  const [scarf] = layersOf('avatar-scarf')
  if (
    !layers[scarf].pixels.some(
      ({ x, y, role }) => role === 'K' && seen.get(`${x},${y}`)?.layer === scarf,
    )
  ) {
    problems.push('the scarf shows no colour')
  }
  if (mood === 'happy') {
    for (const arm of layersOf('avatar-arm')) {
      if (!fullyVisible(arm)) {
        problems.push('a raised arm is covered')
      }
    }
  }
  return problems
}

describe('pixelFigure', () => {
  it('draws every figure the server takes, in every mood, complete and inside its grid', () => {
    let figures = 0
    const problems: string[] = []
    for (const build of Object.keys(BUILDS) as AvatarBuild[]) {
      for (const hair of Object.keys(HAIRS) as AvatarHair[]) {
        for (const top of Object.keys(TOPS) as AvatarTop[]) {
          for (const extras of ALLOWED_EXTRAS) {
            for (const mood of MOODS) {
              figures += 1
              const avatar = { ...BASE, build, hair, top, extras }
              problems.push(
                ...problemsOf(avatar, mood).map(
                  (problem) => `${build} ${hair} ${top} ${extras.join('+')} ${mood}: ${problem}`,
                ),
              )
            }
          }
        }
      }
    }

    expect(ALLOWED_EXTRAS).toHaveLength(12)
    expect(figures).toBe(13824)
    expect(problems.slice(0, 20)).toEqual([])
  }, 120_000)

  it('draws a bot as a robot in every mood, complete and inside its grid', () => {
    const robot: Avatar = { ...BASE, build: 'ROBOT' }
    for (const mood of MOODS) {
      const layers = figureLayers(robot, mood)
      const pixels = layers.flatMap((layer) => layer.pixels)
      expect(
        pixels.filter(({ x, y }) => x < 0 || y < 0 || x >= GRID_WIDTH || y >= GRID_HEIGHT),
      ).toEqual([])
      expect(layers.map(({ testId }) => testId)).toEqual(
        expect.arrayContaining(['avatar-head', 'avatar-face', 'avatar-body', 'avatar-arm']),
      )
      // The eyes are drawn last, so nothing covers them.
      expect(layers.at(-1)?.pixels.some(({ role }) => role === '4')).toBe(true)
    }
    const faces = MOODS.map((mood) =>
      JSON.stringify(figureLayers(robot, mood).find(({ testId }) => testId === 'avatar-face')),
    )
    expect(new Set(faces).size).toBe(4)
  })

  it('gives a robot the colour of its team on antenna and chest', () => {
    const robot: Avatar = { ...BASE, build: 'ROBOT' }
    const fills = (team: 'RED' | 'BLUE') =>
      pixelFigure(robot, 'idle', team)
        .filter(({ testId }) => testId === 'avatar-chest' || testId === 'avatar-antenna')
        .flatMap(({ runs }) => runs.map(({ fill }) => fill))

    expect(fills('RED')).toContain('var(--team-red)')
    expect(fills('BLUE')).toContain('var(--team-blue)')
  })

  it('raises both arms above the shoulders only when happy', () => {
    const topOfArms = (mood: AvatarMood) =>
      figureLayers(BASE, mood)
        .filter(({ testId }) => testId === 'avatar-arm')
        .map(({ pixels }) => Math.min(...pixels.map(({ y }) => y)))

    for (const mood of ['idle', 'shocked', 'sad'] as const) {
      expect(topOfArms(mood)).toEqual([22, 22])
    }
    expect(topOfArms('happy').every((top) => top < 21)).toBe(true)
  })

  it('shows four different faces', () => {
    const faces = MOODS.map((mood) =>
      JSON.stringify(figureLayers(BASE, mood).find(({ testId }) => testId === 'avatar-face')),
    )

    expect(new Set(faces).size).toBe(4)
  })

  it('paints skin, hair, beard and top in the colours of the builder, with darker edges of the same colour', () => {
    const avatar: Avatar = {
      ...BASE,
      skin: 'MINT',
      hairColour: 'PINK',
      topColour: 'ORANGE',
      extras: ['BEARD'],
    }
    const fills = (testId: string) =>
      new Set(
        pixelFigure(avatar, 'idle')
          .filter((layer) => layer.testId === testId)
          .flatMap(({ runs }) => runs.map(({ fill }) => fill))
          .filter((fill) => fill !== 'var(--figure-outline)'),
      )

    expect(fills('avatar-head')).toEqual(new Set([SKINS.MINT.hex, shadeOf(SKINS.MINT.hex)]))
    expect(fills('avatar-hair')).toEqual(
      new Set([HAIR_COLOURS.PINK.hex, shadeOf(HAIR_COLOURS.PINK.hex)]),
    )
    expect(fills('avatar-extra-BEARD')).toEqual(
      new Set([HAIR_COLOURS.PINK.hex, shadeOf(HAIR_COLOURS.PINK.hex)]),
    )
    expect(fills('avatar-body')).toEqual(
      new Set([TOP_COLOURS.ORANGE.hex, shadeOf(TOP_COLOURS.ORANGE.hex)]),
    )
  })

  it('paints a cap on a white top in raspberry, like before', () => {
    const fills = pixelFigure({ ...BASE, hair: 'CAP', topColour: 'WHITE' }, 'idle')
      .filter(({ testId }) => testId === 'avatar-hair')
      .flatMap(({ runs }) => runs.map(({ fill }) => fill))

    expect(fills).toContain(TOP_COLOURS.ROSE.hex)
    expect(fills).not.toContain(TOP_COLOURS.WHITE.hex)
  })

  it('gives glasses a solid light lens', () => {
    const fills = pixelFigure({ ...BASE, extras: ['GLASSES'] }, 'idle')
      .filter(({ testId }) => testId === 'avatar-extra-GLASSES')
      .flatMap(({ runs }) => runs.map(({ fill }) => fill))

    expect(new Set(fills)).toEqual(new Set(['var(--figure-outline)', FIXED_COLOURS.glassLens]))
  })

  it('leaves out the pixels of a colour it does not know and draws the rest', () => {
    const avatar = { ...BASE, skin: 'NEON', topColour: 'NEON' } as unknown as Avatar

    const layers = pixelFigure(avatar, 'idle')

    const fills = layers.flatMap(({ runs }) => runs.map(({ fill }) => fill))
    expect(fills.every((fill) => typeof fill === 'string' && !fill.includes('NEON'))).toBe(true)
    expect(layers.find(({ testId }) => testId === 'avatar-hair')!.runs.length).toBeGreaterThan(0)
  })

  it('draws a figure with a build, hair or top it does not know from the parts it knows', () => {
    const avatar = {
      ...BASE,
      build: 'TINY',
      hair: 'toString',
      top: 'CAPE',
      extras: ['MONOCLE', 'BEARD'],
    } as unknown as Avatar

    const testIds = pixelFigure(avatar, 'happy').map(({ testId }) => testId)

    expect(testIds).toContain('avatar-head')
    expect(testIds).toContain('avatar-extra-BEARD')
    expect(testIds).not.toContain('avatar-hair')
  })

  it('merges pixels of one colour into few rectangles', () => {
    const rectangles = pixelFigure(
      {
        ...BASE,
        build: 'ROUND',
        hair: 'AFRO',
        top: 'STRIPES',
        extras: ['GLASSES', 'BEARD', 'FRECKLES'],
      },
      'happy',
    ).flatMap(({ runs }) => runs)

    expect(rectangles.length).toBeLessThan(400)
  })
})
