import { expect, it } from 'vitest'
import worldFile from '../../../server/src/main/resources/world/world.json?raw'
import walksFile from '../../../server/src/test/resources/world/walks.json?raw'
import type { Point, WorldMap } from './link'
import { stepFrom } from './steps'

type Walk = { name: string; steps: (Point & { times: number })[]; end: Point }

const map = JSON.parse(worldFile) as WorldMap

it.each(JSON.parse(walksFile) as Walk[])('ends where the server does: $name', ({ steps, end }) => {
  let place = map.start
  for (const { x, y, times } of steps) {
    for (let i = 0; i < times; i += 1) {
      place = stepFrom(place, { x, y }, map)
    }
  }
  expect(place).toEqual(end)
})
