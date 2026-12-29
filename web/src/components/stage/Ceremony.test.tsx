import { act, render, screen, within } from '@testing-library/react'
import { ShowMomentsContext, type NumberedShowMoment } from '@/connection/showMoments'
import type { PlayerView, RoomView, Team } from '@/generated/messages'
import { LookOfTheScreen } from '@/looks/LookOfTheScreen'
import type { LookId } from '@/looks/looks'
import { prefersStillness } from '@/looks/studioRoom/stillness'
import { ADMIN_CHOOSES, NOT_RATED, ANY_AVATAR } from '@/test/rooms'
import { Ceremony } from './Ceremony'

vi.mock('@/looks/studioRoom/stillness', () => ({ prefersStillness: vi.fn(() => false) }))

const player = (nickname: string): PlayerView => ({
  nickname,
  admin: false,
  self: false,
  connected: true,
  bot: null,
  avatar: ANY_AVATAR,
})

function resultFor(winner: Team | null, reds = ['Anna', 'Ben', 'Eva']): RoomView {
  return {
    type: 'roomView',
    watched: false,
    directors: [],
    code: 'K7PQM',
    phase: 'RESULT',
    serverTime: 0,
    maxPlayers: 12,
    look: 'pixel',
    order: 'FIXED',
    preview: 'SHOWN',
    advance: 'AUTOMATIC',
    choice: ADMIN_CHOOSES,
    ratings: NOT_RATED,
    rating: null,
    vote: null,
    playlist: [],
    roundTypes: [],
    teams: [
      { id: 'RED', name: 'Rot', players: reds.map(player) },
      { id: 'BLUE', name: 'Blau', players: [player('Carla'), player('Finn')] },
    ],
    match: {
      scores: [
        { team: 'RED', name: 'Rot', points: winner === 'RED' ? 50 : 30 },
        { team: 'BLUE', name: 'Blau', points: 30 },
      ],
      round: null,
      winner,
      upcoming: null,
      accepted: [],
      pause: null,
      roundSkipped: false,
      rounds: [],
      corrections: [],
      wheel: [],
      lead: null,
    },
  }
}

const finished = (winner: Team | null): NumberedShowMoment[] => [
  { id: 1, moment: { type: 'eveningFinished', winner } },
]

function ceremony(room: RoomView, moments: NumberedShowMoment[] = [], look: LookId = 'pixel') {
  return (
    <LookOfTheScreen look={look}>
      <ShowMomentsContext value={moments}>
        <Ceremony room={room} />
      </ShowMomentsContext>
    </LookOfTheScreen>
  )
}

function holders() {
  return screen
    .getAllByRole('img')
    .filter((figure) => within(figure).queryByTestId('trophy'))
    .map((figure) => figure.getAttribute('aria-label'))
}

const wait = (millis: number) => act(() => vi.advanceTimersByTime(millis))

describe('the trophy at the ceremony', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.mocked(prefersStillness).mockReturnValue(false)
  })
  afterEach(() => vi.useRealTimers())

  it.each(['pixel', 'animated'] as const)(
    'comes with the host and then goes from the middle through the whole team in %s',
    (look) => {
      const room = resultFor('RED')
      const page = render(ceremony(room, finished('RED'), look))

      expect(screen.getByTestId('farewell')).toHaveTextContent('Der Pokal für Rot!')
      expect(holders()).toEqual(['Moderator'])
      // The next view of the room empties the show moments.
      page.rerender(ceremony(room, [], look))
      wait(3_000)
      expect(holders()).toEqual(['Ben'])
      expect(screen.getByTestId('farewell')).toHaveTextContent('Glückwunsch, Rot!')
      wait(2_000)
      expect(holders()).toEqual(['Eva'])
      wait(2_000)
      expect(holders()).toEqual(['Anna'])
      wait(20_000)
      expect(holders()).toEqual(['Anna'])
    },
  )

  it('tells on the wall whose trophy it is until the team has it, for phones without a host', () => {
    render(ceremony(resultFor('RED'), finished('RED')))
    const wall = within(screen.getByTestId('studio-wall'))

    expect(wall.getByText('Der Pokal für Rot!')).toBeInTheDocument()
    wait(3_000)
    expect(wall.queryByText('Der Pokal für Rot!')).toBeNull()
  })

  it('is with the last player for whoever opens the page later', () => {
    render(ceremony(resultFor('RED')))

    expect(holders()).toEqual(['Anna'])
  })

  it('stays with the player in the middle while animations are off', () => {
    vi.mocked(prefersStillness).mockReturnValue(true)
    render(ceremony(resultFor('RED'), finished('RED')))

    expect(holders()).toEqual(['Ben'])
    wait(20_000)
    expect(holders()).toEqual(['Ben'])
  })

  it('goes on when a player leaves meanwhile, and back to the host without players', () => {
    const page = render(ceremony(resultFor('RED'), finished('RED')))
    wait(3_000)
    wait(2_000)

    page.rerender(ceremony(resultFor('RED', ['Ben'])))
    expect(holders()).toEqual(['Ben'])
    page.rerender(ceremony(resultFor('RED', [])))
    expect(holders()).toEqual(['Moderator'])
  })

  it('stands between two cheering teams after a tie', () => {
    render(ceremony(resultFor(null), finished(null)))

    expect(holders()).toEqual([])
    expect(screen.getByTestId('trophy')).toHaveAttribute('data-trophy', 'BOTH')
    for (const name of ['Anna', 'Carla']) {
      expect(within(screen.getByRole('img', { name })).getByTestId('avatar-motion')).toHaveClass(
        'motion-safe:animate-avatar-cheer',
      )
    }
  })
})
