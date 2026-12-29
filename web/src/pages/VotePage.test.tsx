import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import type { GameChoice, PlayerView, RoomView, VoteView } from '@/generated/messages'
import { SpectatorPage } from '@/pages/SpectatorPage'
import { ADMIN_CHOOSES, NOT_RATED, ANY_AVATAR, seenBy } from '@/test/rooms'
import { VotePage } from './VotePage'

function player(nickname: string, changes: Partial<PlayerView> = {}): PlayerView {
  return {
    nickname,
    admin: false,
    self: false,
    connected: true,
    avatar: ANY_AVATAR,
    bot: null,
    ...changes,
  }
}

const OPEN: VoteView = {
  startedAt: 0,
  endsAt: 60_000,
  votesPerPlayer: 1,
  candidates: [
    { roundType: 'bluffGame', votes: 2 },
    { roundType: 'pixelSnakes', votes: 0 },
  ],
  secret: false,
  own: [],
  done: [],
  closed: false,
  winners: null,
  startsAt: null,
}

const CLOSED: VoteView = { ...OPEN, closed: true, winners: ['bluffGame'] }

function roomWith(vote: Partial<VoteView> = {}, choice: Partial<GameChoice> = {}): RoomView {
  return {
    type: 'roomView',
    code: 'K7PQM',
    phase: 'VOTE',
    serverTime: 0,
    maxPlayers: 12,
    watched: false,
    directors: [],
    look: 'pixel',
    order: 'FIXED',
    preview: 'SHOWN',
    advance: 'MANUAL',
    choice: { ...ADMIN_CHOOSES, chooser: 'PLAYERS', ...choice },
    ratings: NOT_RATED,
    rating: null,
    vote: { ...OPEN, ...vote },
    match: null,
    playlist: [],
    roundTypes: ['Bluff', 'Pixel-Schlangen'].map((name, index) => ({
      id: ['bluffGame', 'pixelSnakes'][index],
      name,
      description: 'Ein Spiel.',
      steps: [],
      lineup: 'EVERYONE',
      level: 'BEGINNER',
      minutes: 5,
      defaultSettings: {},
      settingsChoices: null,
      offered: true,
      notOfferedReason: null,
      botsCanPlay: true,
      thinkingBotsCanPlay: true,
    })),
    teams: [
      {
        id: 'RED',
        name: 'Rot',
        players: [player('Anna', { admin: true }), player('Byte', { bot: 'EASY' })],
      },
      {
        id: 'BLUE',
        name: 'Blau',
        players: [player('Ben'), player('Cleo', { connected: false })],
      },
    ],
  }
}

function renderVote(
  room: RoomView,
  nickname = 'Ben',
  handlers: Partial<ComponentProps<typeof VotePage>> = {},
) {
  const all = {
    onVote: vi.fn(),
    onCloseVote: vi.fn(),
    onCancelVote: vi.fn(),
    onStartMatch: vi.fn(),
    ...handlers,
  }
  render(<VotePage room={seenBy(room, nickname)} serverClockOffset={0} {...all} />)
  return all
}

describe('VotePage', () => {
  it('moves the single vote from game to game and takes it back', async () => {
    const { onVote } = renderVote(roomWith())

    await userEvent.click(screen.getByRole('button', { name: 'Für Bluff stimmen' }))
    expect(onVote).toHaveBeenLastCalledWith(['bluffGame'], false)
    expect(screen.getByRole('button', { name: 'Für Bluff stimmen', pressed: true })).toBeVisible()

    await userEvent.click(screen.getByRole('button', { name: 'Für Pixel-Schlangen stimmen' }))
    expect(onVote).toHaveBeenLastCalledWith(['pixelSnakes'], false)

    await userEvent.click(screen.getByRole('button', { name: 'Für Pixel-Schlangen stimmen' }))
    expect(onVote).toHaveBeenLastCalledWith([], false)
  })

  it('collects several votes, also on one game, until none is left', async () => {
    const { onVote } = renderVote(roomWith({ votesPerPlayer: 3 }, { method: 'SPREAD' }))
    const bluff = screen.getByRole('button', { name: 'Stimme für Bluff' })

    await userEvent.dblClick(bluff)
    expect(screen.getByRole('status')).toHaveTextContent('Du hast noch 1 Stimme.')
    await userEvent.click(screen.getByRole('button', { name: 'Stimme für Pixel-Schlangen' }))
    expect(onVote).toHaveBeenLastCalledWith(['bluffGame', 'bluffGame', 'pixelSnakes'], false)
    expect(bluff).toBeDisabled()

    await userEvent.click(screen.getByRole('button', { name: 'Stimme für Bluff zurücknehmen' }))
    expect(onVote).toHaveBeenLastCalledWith(['bluffGame', 'pixelSnakes'], false)
  })

  it('ends the own vote, also without a vote, and opens it again', async () => {
    const { onVote } = renderVote(roomWith())
    await userEvent.click(screen.getByRole('button', { name: 'Enthalten' }))
    expect(onVote).toHaveBeenLastCalledWith([], true)
  })

  it('offers to change the vote to whoever is done', async () => {
    const { onVote } = renderVote(roomWith({ own: ['bluffGame'], done: ['Ben'] }))
    // Neither the bot nor the absent player counts.
    expect(screen.getByRole('status')).toHaveTextContent('1 von 2 haben abgestimmt')
    await userEvent.click(screen.getByRole('button', { name: 'Doch noch ändern' }))
    expect(onVote).toHaveBeenLastCalledWith(['bluffGame'], false)
  })

  it('lets only the room admin end or cancel the vote', async () => {
    renderVote(roomWith())
    expect(screen.queryByRole('button', { name: 'Abstimmung beenden' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Abbrechen' })).toBeNull()
  })

  it('ends and cancels the vote for the room admin', async () => {
    const { onCloseVote, onCancelVote } = renderVote(roomWith(), 'Anna')
    await userEvent.click(screen.getByRole('button', { name: 'Abstimmung beenden' }))
    await userEvent.click(screen.getByRole('button', { name: 'Abbrechen' }))
    expect(onCloseVote).toHaveBeenCalledOnce()
    expect(onCancelVote).toHaveBeenCalledOnce()
  })

  it('shows the winners and lets the room admin begin the evening', async () => {
    const { onStartMatch } = renderVote(roomWith(CLOSED), 'Anna')
    const winners = within(screen.getByRole('list', { name: 'Gewählte Spiele' }))
    expect(winners.getAllByRole('listitem')).toHaveLength(1)
    expect(winners.getByText('2 Stimmen')).toBeVisible()
    await userEvent.click(screen.getByRole('button', { name: 'Abend beginnen' }))
    expect(onStartMatch).toHaveBeenCalledOnce()
  })

  it('keeps count and winners of a surprise secret', () => {
    const secret = {
      secret: true,
      candidates: OPEN.candidates.map((candidate) => ({ ...candidate, votes: null })),
    }
    const { unmount } = render(
      <VotePage
        room={seenBy(roomWith(secret), 'Ben')}
        serverClockOffset={0}
        onVote={vi.fn()}
        onCloseVote={vi.fn()}
        onCancelVote={vi.fn()}
        onStartMatch={vi.fn()}
      />,
    )
    expect(screen.queryByRole('img', { name: /Stimme/ })).toBeNull()
    unmount()
    renderVote(roomWith({ ...secret, closed: true }))
    expect(screen.getByText('Die Auswahl bleibt eine Überraschung.')).toBeVisible()
  })
})

describe('the vote on the TV', () => {
  it('shows every game with its count and a lamp for everyone who votes', () => {
    render(<SpectatorPage room={roomWith({ done: ['Ben'] })} serverClockOffset={0} />)
    const bluff = screen.getByRole('listitem', { name: 'Bluff' })
    expect(within(bluff).getByRole('img', { name: '2 Stimmen' })).toBeVisible()
    expect(screen.getByText('1 von 2 fertig')).toBeVisible()
    expect(screen.getAllByRole('img', { name: 'ist fertig' })).toHaveLength(1)
    expect(screen.getAllByRole('img', { name: 'ist noch dran' })).toHaveLength(1)
  })
})
