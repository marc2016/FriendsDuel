import { heldDirection, turnsTo } from '@/rounds/pixelSnakes/stickSteering'
import { snake, snakesView } from '@/rounds/pixelSnakes/fixtures'

describe('steering with the stick', () => {
  it('points to one of four directions, to none in the middle', () => {
    expect(heldDirection({ x: 0, y: 0 }, null)).toBeNull()
    expect(heldDirection({ x: 90, y: 5 }, null)).toEqual({ to: 'RIGHT', lean: null })
    expect(heldDirection({ x: -30, y: -90 }, null)).toEqual({ to: 'UP', lean: 'LEFT' })
  })

  it('keeps its axis near a diagonal until the other one is clearly stronger', () => {
    const right = { to: 'RIGHT' as const, lean: null }
    expect(heldDirection({ x: 65, y: 75 }, right)?.to).toBe('RIGHT')
    expect(heldDirection({ x: 50, y: 85 }, right)?.to).toBe('DOWN')
    expect(heldDirection({ x: 75, y: 65 }, { to: 'DOWN', lean: null })?.to).toBe('DOWN')
  })

  it('turns back over the side the stick leans to, or over the one with room', () => {
    const own = snake('Anna', 'RED', [100, 99, 98])
    const free = snakesView({ snakes: [own] })
    expect(turnsTo({ to: 'LEFT', lean: 'DOWN' }, 'RIGHT', free, own)).toEqual(['DOWN', 'LEFT'])
    expect(turnsTo({ to: 'LEFT', lean: null }, 'RIGHT', free, own)).toEqual(['UP', 'LEFT'])

    // Another snake lies right above.
    const blocked = snakesView({ snakes: [own, snake('Ben', 'BLUE', [77, 76, 75])] })
    expect(turnsTo({ to: 'LEFT', lean: 'UP' }, 'RIGHT', blocked, own)).toEqual(['DOWN', 'LEFT'])

    // At the wall only the inside is left.
    const atTop = snake('Anna', 'RED', [5, 4, 3])
    expect(
      turnsTo({ to: 'LEFT', lean: null }, 'RIGHT', snakesView({ snakes: [atTop] }), atTop),
    ).toEqual(['DOWN', 'LEFT'])
  })
})
