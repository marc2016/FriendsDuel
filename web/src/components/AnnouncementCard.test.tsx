import { render, screen, within } from '@testing-library/react'
import type { PlayerView, RoomView } from '@/generated/messages'
import { ADMIN_CHOOSES, NOT_RATED, ANY_AVATAR } from '@/test/rooms'
import { AnnouncementCard, announcedIn } from './AnnouncementCard'

const player = (nickname: string, changes: Partial<PlayerView> = {}): PlayerView => ({
  bot: null,
  nickname,
  admin: false,
  self: false,
  connected: true,
  avatar: ANY_AVATAR,
  ...changes,
})

const upcoming = {
  number: 1,
  count: 1,
  roundType: 'testRound',
  settings: { points: 10 },
  multiplier: 1,
  hidden: false,
}

const room: RoomView = {
  type: 'roomView',
  code: 'K7PQM',
  phase: 'ROUND_BREAK',
  serverTime: 0,
  maxPlayers: 12,
  watched: false,
  directors: [],
  look: 'pixel',
  order: 'FIXED',
  preview: 'SHOWN',
  advance: 'AUTOMATIC',
  choice: ADMIN_CHOOSES,
  ratings: NOT_RATED,
  rating: null,
  vote: null,
  playlist: [{ roundType: 'testRound', settings: { points: 10 }, multiplier: 1, hidden: false }],
  roundTypes: [],
  teams: [
    { id: 'RED', name: 'Rot', players: [player('Anna'), player('Byte', { bot: 'EASY' })] },
    { id: 'BLUE', name: 'Blau', players: [player('Ben', { connected: false }), player('Carla')] },
  ],
  match: {
    scores: [],
    round: null,
    winner: null,
    upcoming,
    accepted: ['Anna'],
    pause: null,
    roundSkipped: false,
    rounds: [],
    corrections: [],
    wheel: [],
    lead: null,
  },
}

describe('AnnouncementCard', () => {
  it('waits for connected players only, like the server, never for a bot or a player who left', () => {
    render(<AnnouncementCard room={room} announced={announcedIn(room.match!)!} />)

    const acceptances = within(screen.getByRole('list', { name: 'Zusagen' })).getAllByRole(
      'listitem',
    )
    expect(acceptances.map((item) => item.textContent)).toEqual(['Anna bereit', 'Carla ausstehend'])
  })

  it('announces no game while the wheel still decides or the next game is a surprise', () => {
    expect(announcedIn({ ...room.match!, upcoming: null })).toBeNull()
    expect(
      announcedIn({
        ...room.match!,
        upcoming: { ...upcoming, roundType: null, settings: null, hidden: true },
      }),
    ).toBeNull()
    expect(announcedIn(room.match!)).toEqual(upcoming)
  })
})
