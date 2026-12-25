import type { PixelSnakesView } from '@/generated/messages'
import { Glide } from '@/rounds/pixelSnakes/glide'
import { snake, snakesView } from '@/rounds/pixelSnakes/fixtures'

const STEP_MILLIS = 1000 / 6

function anna(cells: number[], extra: Partial<PixelSnakesView> = {}) {
  return snakesView({
    snakes: [snake('Anna', 'RED', cells, cells.length ? {} : { waiting: 12, length: 3 })],
    ...extra,
  })
}

/** Anna's head after so many steps to the right. */
const after = (steps: number) => anna([27 + steps, 26 + steps, 25 + steps])

const headX = (glide: Glide) => glide.picture().snakes[0].line[0].x

describe('the gliding of the pixel snakes', () => {
  it('moves head and tail evenly between two steps', () => {
    const glide = new Glide(after(0))
    glide.add(after(1), 0)

    glide.advanceTo(STEP_MILLIS / 4)
    const [{ line }] = glide.picture().snakes
    expect(line[0].x).toBeCloseTo(3.75)
    expect(line.at(-1)!.x).toBeCloseTo(1.75)

    glide.advanceTo(STEP_MILLIS * 2)
    expect(headX(glide)).toBeCloseTo(4.5)
    expect(glide.moving).toBe(false)
  })

  it('leaves the tail where it is while the snake grows', () => {
    const glide = new Glide(anna([27, 26, 25]))
    glide.add(anna([28, 27, 26, 25]), 0)
    glide.advanceTo(STEP_MILLIS / 2)

    expect(glide.picture().snakes[0].line.at(-1)!.x).toBeCloseTo(1.5)
  })

  it('never stands still or jumps when steps arrive unevenly', () => {
    const glide = new Glide(after(0))
    const arrivals = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(
      (step) => step * STEP_MILLIS + (step % 3) * 20,
    )
    const moves: number[] = []
    let arrived = 0
    let before = headX(glide)
    for (let now = 0; now < 11 * STEP_MILLIS; now += 10) {
      while (arrivals[arrived] <= now) {
        arrived += 1
        glide.add(after(arrived), arrivals[arrived - 1])
      }
      glide.advanceTo(now)
      if (now > 3 * STEP_MILLIS) moves.push(headX(glide) - before)
      before = headX(glide)
    }

    const even = 10 / STEP_MILLIS
    expect(Math.min(...moves)).toBeGreaterThan(even * 0.9)
    expect(Math.max(...moves)).toBeLessThan(even * 1.5)
  })

  it('jumps ahead when it is far behind, such as after a hidden tab', () => {
    const glide = new Glide(after(0))
    for (let step = 1; step <= 5; step++) glide.add(after(step), 0)

    expect(headX(glide)).toBeGreaterThanOrEqual(6.5)
  })

  it('keeps a crashed snake for one step and brings it back without gliding', () => {
    const glide = new Glide(after(0))
    glide.add(anna([]), 0)
    glide.advanceTo(STEP_MILLIS / 2)
    expect(glide.picture().snakes[0]).toMatchObject({ crashes: true })

    glide.advanceTo(STEP_MILLIS * 2)
    expect(glide.picture().snakes).toEqual([])

    glide.add(after(0), 1000)
    glide.advanceTo(1000 + STEP_MILLIS / 2)
    expect(glide.picture().snakes).toEqual([])
    glide.advanceTo(1000 + STEP_MILLIS * 2)
    expect(headX(glide)).toBeCloseTo(3.5)
  })

  it('does not take a planned turn for a step', () => {
    const glide = new Glide(after(0))
    glide.add({ ...after(0), planned: ['UP'] }, 0)

    expect(glide.moving).toBe(false)
  })
})
