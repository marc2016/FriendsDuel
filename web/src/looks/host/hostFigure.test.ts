import { describe, expect, it } from 'vitest'
import { GRID_HEIGHT, GRID_WIDTH } from '@/avatar/pixel/grid'
import { hostFigure } from './hostFigure'

describe('the show host', () => {
  it('stands on the grid of the figures in a suit with a bow tie and a microphone', () => {
    const layers = hostFigure()
    const runs = layers.flatMap((layer) => layer.runs)

    expect(layers.map((layer) => layer.testId)).toEqual(
      expect.arrayContaining(['host-suit', 'host-bow-tie', 'host-microphone']),
    )
    for (const { x, y, width, height } of runs) {
      expect(Number.isInteger(x) && Number.isInteger(y)).toBe(true)
      expect(x >= 0 && y >= 0 && x + width <= GRID_WIDTH && y + height <= GRID_HEIGHT).toBe(true)
    }
    expect(Math.max(...runs.map(({ y, height }) => y + height))).toBe(GRID_HEIGHT)
  })

  it('puts the microphone away to hold the trophy with both hands', () => {
    const layers = hostFigure(true).map((layer) => layer.testId)

    expect(layers).not.toContain('host-microphone')
    expect(layers).not.toContain('host-hands')
  })
})
