import type { WorldWindow } from './world/WorldGame'

const GAP = 0.008

type Part = { x: number; y: number; width: number; height: number }

/**
 * One window for each seeker. Up to three seekers leave a place of its own for the map; with more
 * the windows fill the wall and the map lies in the corner.
 */
export function tvLayout(seekers: string[]): { windows: WorldWindow[]; map: Part } {
  const withMap = seekers.length <= 3
  const cells = Math.max(1, seekers.length + (withMap ? 1 : 0))
  const columns = Math.ceil(Math.sqrt(cells))
  const rows = Math.ceil(cells / columns)
  const cell = (index: number): Part => ({
    x: (index % columns) / columns + (index % columns === 0 ? 0 : GAP),
    y: Math.floor(index / columns) / rows + (index < columns ? 0 : GAP),
    width: 1 / columns - (index % columns === 0 ? 0 : GAP),
    height: 1 / rows - (index < columns ? 0 : GAP),
  })
  const windows = seekers.map((follow, index) => ({ follow, ...cell(index) }))
  if (!withMap) {
    return { windows, map: { x: 0.8, y: 0.74, width: 0.2, height: 0.26 } }
  }
  const map = cell(seekers.length)
  return { windows, map: { ...map, width: 1 - map.x } }
}
