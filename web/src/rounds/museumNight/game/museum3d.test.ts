import { farOf } from './museum3d'

const light = {
  x: 0,
  y: 50,
  angle: 0,
  halfAngle: 1,
  reach: 200,
  kind: 'torch',
} as unknown as Parameters<typeof farOf>[0]
const wall = { x: 100, y: 0, width: 10, height: 100 }

describe('how far a light reaches', () => {
  it('ends at the first wall in its way', () => {
    expect(farOf(light, 0, [{ ...wall, x: 150 }, wall])).toBeCloseTo(100)
    expect(farOf(light, Math.PI / 4, [wall])).toBe(200)
  })

  it('goes on past walls beside and behind it', () => {
    expect(farOf(light, Math.PI, [wall])).toBe(200)
    expect(farOf(light, 0, [{ ...wall, y: 60 }])).toBe(200)
    expect(farOf(light, 0, [{ ...wall, x: 300 }])).toBe(200)
  })
})
