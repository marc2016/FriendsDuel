import { describe, expect, it } from 'vitest'
import { randomAvatar } from '@/avatar/randomAvatar'
import type { TeamView } from '@/generated/messages'
import { arrivalsIn, introDurationMillis, introMomentAt } from './introTimeline'

const avatar = randomAvatar(() => 0)

const player = (nickname: string) => ({
  nickname,
  admin: false,
  self: false,
  connected: true,
  avatar,
  bot: null,
})

describe('the red carpet intro', () => {
  it('lets the players arrive team by team in the order of the room', () => {
    const teams: TeamView[] = [
      { id: 'RED', name: 'Rot', players: [player('Anna'), player('Cleo')] },
      { id: 'BLUE', name: 'Blau', players: [player('Ben')] },
    ]

    expect(arrivalsIn(teams).map(({ nickname, team }) => [nickname, team])).toEqual([
      ['Anna', 'RED'],
      ['Cleo', 'RED'],
      ['Ben', 'BLUE'],
    ])
  })

  it('lasts as long as the server keeps the round waiting', () => {
    expect(introDurationMillis(2)).toBe(3_000 + 2 * 4_000 + 2_500)
  })

  it('opens, lets everyone arrive one after the other and closes', () => {
    expect(introMomentAt(-50, 2)).toEqual({ part: 'opening', at: 0 })
    expect(introMomentAt(2_999, 2)).toEqual({ part: 'opening', at: 2_999 })
    expect(introMomentAt(3_000, 2)).toEqual({ part: 'arrival', index: 0, at: 0 })
    expect(introMomentAt(8_500, 2)).toEqual({ part: 'arrival', index: 1, at: 1_500 })
    expect(introMomentAt(11_000, 2)).toEqual({ part: 'closing', at: 0 })
  })
})
