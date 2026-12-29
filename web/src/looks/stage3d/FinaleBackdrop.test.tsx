import { render } from '@testing-library/react'
import { ShowMomentsContext, type NumberedShowMoment } from '@/connection/showMoments'
import type { RoomView, Team } from '@/generated/messages'
import { FinaleBackdrop } from '@/looks/stage3d/FinaleBackdrop'
import { Stage3dBackdrop } from '@/looks/stage3d/Stage3dBackdrop'

vi.mock('@/looks/stage3d/Stage3dBackdrop', () => ({ Stage3dBackdrop: vi.fn(() => null) }))

function propsOf(winner: Team | null, moments: NumberedShowMoment[] = []) {
  const room = {
    teams: [
      { id: 'RED', name: 'Rot', players: [{ nickname: 'Anna' }, { nickname: 'Ben' }] },
      { id: 'BLUE', name: 'Blau', players: [{ nickname: 'Cem' }] },
    ],
    match: {
      winner,
      scores: [
        { team: 'RED', name: 'Rot', points: 12 },
        { team: 'BLUE', name: 'Blau', points: winner ? 7 : 12 },
      ],
    },
  } as unknown as RoomView
  render(
    <ShowMomentsContext value={moments}>
      <FinaleBackdrop room={room} />
    </ShowMomentsContext>,
  )
  return vi.mocked(Stage3dBackdrop).mock.lastCall![0].props
}

describe('FinaleBackdrop', () => {
  it('writes the winner on the wall and leaves the trophy with the last one after a reload', () => {
    expect(propsOf('RED')).toEqual({
      trophyAt: 1,
      celebrates: false,
      lines: ['Gewinner des Abends', 'Rot gewinnt', 'Endstand: Rot 12 · Blau 7'],
    })
  })

  it('lets the host bring the trophy when the evening has just ended', () => {
    const finished = { id: 1, moment: { type: 'eveningFinished' as const, winner: 'RED' as const } }

    expect(propsOf('RED', [finished])).toMatchObject({ trophyAt: -1, celebrates: false })
  })

  it('celebrates a tie at once', () => {
    const finished = { id: 1, moment: { type: 'eveningFinished' as const, winner: null } }

    expect(propsOf(null, [finished])).toMatchObject({
      celebrates: true,
      lines: ['Das Ende des Abends', 'Unentschieden', 'Endstand: Rot 12 · Blau 12'],
    })
  })
})
