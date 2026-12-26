import { prefersStillness } from '@/looks/studioRoom/stillness'
import { HANDOVER_MILLIS, celebrationDelay, trophyRound } from './handover'
import { TROPHY_HEIGHT, TROPHY_LEFT, TROPHY_TOP, TROPHY_WIDTH, pixelTrophy } from './trophy'

vi.mock('@/looks/studioRoom/stillness', () => ({ prefersStillness: vi.fn(() => false) }))

describe('the way of the trophy', () => {
  it.each([
    [1, [0]],
    [2, [0, 1]],
    [3, [1, 2, 0]],
    [6, [2, 3, 4, 5, 1, 0]],
  ])('starts in the middle of %i players and visits everyone once', (players, round) => {
    expect(trophyRound(players)).toEqual(round)
  })

  it('lets the celebration wait until the winners have the trophy, but not after a tie', () => {
    expect(celebrationDelay({ type: 'eveningFinished', winner: 'RED' })).toBe(HANDOVER_MILLIS)
    expect(celebrationDelay({ type: 'eveningFinished', winner: null })).toBe(0)
  })

  it('starts the celebration at once without animations', () => {
    vi.mocked(prefersStillness).mockReturnValueOnce(true)

    expect(celebrationDelay({ type: 'eveningFinished', winner: 'RED' })).toBe(0)
  })
})

describe('the pixel trophy', () => {
  it('stands on whole pixels inside its frame', () => {
    for (const { x, y, width, height } of pixelTrophy('RED')) {
      expect([x, y, width, height].every(Number.isInteger)).toBe(true)
      expect(x).toBeGreaterThanOrEqual(TROPHY_LEFT)
      expect(y).toBeGreaterThanOrEqual(TROPHY_TOP)
      expect(x + width).toBeLessThanOrEqual(TROPHY_LEFT + TROPHY_WIDTH)
      expect(y + height).toBeLessThanOrEqual(TROPHY_TOP + TROPHY_HEIGHT)
    }
  })

  it.each([
    ['RED', ['var(--team-red)']],
    ['BLUE', ['var(--team-blue)']],
    ['BOTH', ['var(--team-red)', 'var(--team-blue)']],
  ] as const)('has a base for %s', (of, colours) => {
    const teams = pixelTrophy(of).flatMap(({ fill }) => (fill.includes('--team') ? [fill] : []))
    expect(new Set(teams)).toEqual(new Set(colours))
  })
})
