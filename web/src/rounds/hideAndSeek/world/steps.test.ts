import { expect, it } from 'vitest'
import serverWorldFile from '../../../../../server/src/main/resources/world/world.json?raw'
import walksFile from '../../../../../server/src/test/resources/world/walks.json?raw'
import { PACE_IN_COSTUME, stepFrom } from '@/rounds/moving/steps'
import worldFile from './world.json?raw'
import type { Point } from '@/rounds/moving/worldMap'
import { WORLD } from './worldMap'

type Walk = { name: string; steps: (Point & { times: number })[]; end: Point; slides: boolean }

it('has the same world as the server', () => {
  expect(worldFile).toBe(serverWorldFile)
})

it.each(JSON.parse(walksFile) as Walk[])(
  'ends where the server does: $name',
  ({ steps, end, slides }) => {
    let place = WORLD.start
    for (const { x, y, times } of steps) {
      for (let i = 0; i < times; i += 1) {
        place = stepFrom(place, { x, y }, slides ? PACE_IN_COSTUME : 1, WORLD)
      }
    }
    expect(place).toEqual(end)
  },
)
