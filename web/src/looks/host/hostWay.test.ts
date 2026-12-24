import { describe, expect, it } from 'vitest'
import type { TeamView } from '@/generated/messages'
import { BOTH_SOFAS } from '@/looks/studioBreak/BreakPicture'
import { SOFA } from '@/looks/studioRoom/studioRoom'
import { ANY_AVATAR } from '@/test/rooms'
import { HOST_WALK_SECONDS, bubbleBeside, hostBeside, hostOnTheWay } from './hostWay'

const player = (nickname: string) => ({
  bot: null,
  nickname,
  admin: false,
  self: false,
  connected: true,
  avatar: ANY_AVATAR,
})

const teams: TeamView[] = [
  { id: 'RED', name: 'Rot', players: [player('Anna'), player('Ben')] },
  { id: 'BLUE', name: 'Blau', players: [player('Carla')] },
]

describe('the way of the host along the sofas', () => {
  it('stands beside each guest, in front of the sofa of their team', () => {
    const anna = hostBeside(teams, 'Anna')!
    const ben = hostBeside(teams, 'Ben')!
    const carla = hostBeside(teams, 'Carla')!

    expect(anna).toBeGreaterThan(SOFA.red.left)
    expect(ben).toBeGreaterThan(anna)
    expect(ben).toBeLessThan(SOFA.red.left + SOFA.red.width)
    expect(carla).toBeGreaterThan(SOFA.blue.left)
    expect(hostBeside(teams, 'Dora')).toBeUndefined()
  })

  it('walks from one guest to the next and stops there', () => {
    expect(hostOnTheWay(80, 120, 5, 5)).toEqual({ x: 80, walking: true })
    expect(hostOnTheWay(80, 120, 5, 5 + HOST_WALK_SECONDS / 2)).toEqual({ x: 100, walking: true })
    expect(hostOnTheWay(80, 120, 5, 9)).toEqual({ x: 120, walking: false })
    expect(hostOnTheWay(80, 80, 5, 5).walking).toBe(false)
  })

  it('puts the speech bubble where the picture has more room', () => {
    expect(bubbleBeside(hostBeside(teams, 'Anna')!, BOTH_SOFAS)).toHaveProperty('left')
    expect(bubbleBeside(hostBeside(teams, 'Carla')!, BOTH_SOFAS)).toHaveProperty('right')
  })
})
