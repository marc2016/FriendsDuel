import { SHORE, cityOf } from '@/looks/softSkyline/softSkyline'

const PC = 1600
const PHONE = 440

/** The highest point of the box of each house, from its path. */
function tops(width: number) {
  return cityOf(width).near.houses.map(({ path }) => {
    const [, x, top] = path.match(/^M(-?[\d.]+) [\d.]+V([\d.]+)/)!
    return { x: Number(x), top: Number(top) }
  })
}

test('the houses are tall at the edges and low in the middle, behind the page', () => {
  const near = tops(PC)
  const lowest = (from: number, to: number) =>
    Math.min(...near.filter(({ x }) => x >= from && x < to).map(({ top }) => top))

  const middle = lowest(600, 950)
  expect(lowest(-20, 200)).toBeLessThan(middle - 150)
  expect(lowest(1400, 1600)).toBeLessThan(middle - 150)
})

test.each([PHONE, 1200, PC, 3200])('the houses fill a window %i units wide', (width) => {
  const { near, middle, far } = cityOf(width)
  for (const row of [near, middle, far]) {
    const last = row.houses.at(-1)!.path.match(/^M(-?[\d.]+)/)!
    expect(row.houses[0].path).toMatch(/^M-12 /)
    expect(Number(last[1])).toBeGreaterThan(width - 150)
  }
  expect(near.houses.every(({ path }) => path.includes(`${SHORE + 4}z`))).toBe(true)
})

test('neighbours never share a colour, so that every house keeps its outline', () => {
  const { near, middle } = cityOf(PC)
  for (const { houses } of [near, middle])
    houses.slice(1).forEach(({ colour }, index) => expect(colour).not.toBe(houses[index].colour))
})

test('the same window always shows the same city', () => {
  expect(cityOf(PC)).toEqual(cityOf(PC))
})

test('only the front row has windows that go off, as they lie in front of the whole city', () => {
  const { near, middle } = cityOf(PC)

  expect(near.restless.every(Boolean)).toBe(true)
  expect(middle.restless.some(Boolean)).toBe(false)
})
