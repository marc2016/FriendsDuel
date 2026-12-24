import { expect, it } from 'vitest'
import { randomAvatar } from '@/avatar/randomAvatar'
import { brightness } from '@/rounds/hideAndSeek/world/darkness'
import { PROP_ART } from './propArt'
import { canvasColour, drawWalker } from './walkerArt'
import { WORLD } from '@/rounds/hideAndSeek/world/worldMap'

it('has a picture for everything in the world', () => {
  expect(WORLD.props.filter(({ kind }) => !(kind in PROP_ART))).toEqual([])
})

it.each(Object.entries(PROP_ART))('draws %s inside its picture', (_kind, art) => {
  const outside: number[][] = []
  art.draw((x, y, width, height) => {
    const inside =
      x >= -art.width / 2 && x + width <= art.width / 2 && y >= -art.height && y + height <= 0
    if (!inside) {
      outside.push([x, y, width, height])
    }
  }, '#ffffff')
  expect(outside).toEqual([])
})

it('draws walkers only in colours a canvas knows', () => {
  const colours = new Set<string>()
  for (let part = 0; part < 1; part += 0.05) {
    drawWalker(
      (_x, _y, _width, _height, colour) => colours.add(colour),
      { avatar: randomAvatar(() => part), team: part < 0.5 ? 'RED' : 'BLUE' },
      1,
    )
  }
  expect([...colours].filter((colour) => !/^(#|rgba?\()/.test(colour))).toEqual([])
})

it('mixes the darker tone of a colour variable', () => {
  expect(canvasColour('color-mix(in srgb, var(--team-red) 72%, black)')).toBe('rgb(184, 42, 57)')
})

it('lights the way ahead and leaves the rest dark', () => {
  const torch = { x: 0, y: 0, angle: 0 }

  expect(brightness(100, 0, [torch])).toBe(3)
  expect(brightness(-100, 0, [torch])).toBe(0)
  expect(brightness(-20, 0, [torch])).toBe(3)
  expect(brightness(300, 0, [torch])).toBe(0)
})
