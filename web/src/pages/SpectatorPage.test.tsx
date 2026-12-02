import { render, screen, within } from '@testing-library/react'
import type { RoomView } from '@/generated/messages'
import { SpectatorPage, SpectatorWaitingPage } from './SpectatorPage'

const lobbySeenByAScreen: RoomView = {
  type: 'roomView',
  code: 'K7PQM',
  phase: 'LOBBY',
  serverTime: 1_000_000,
  playlist: [],
  roundTypes: [{ id: 'testRound', name: 'Testrunde', defaultSettings: { points: 10 } }],
  teams: [
    {
      id: 'RED',
      name: 'Rot',
      players: [
        { nickname: 'Anna', admin: true, self: false, connected: true },
        { nickname: 'Cleo', admin: false, self: false, connected: true },
      ],
    },
    {
      id: 'BLUE',
      name: 'Blau',
      players: [{ nickname: 'Ben', admin: false, self: false, connected: true }],
    },
  ],
  match: null,
}

const roundSeenByAScreen: RoomView = {
  ...lobbySeenByAScreen,
  phase: 'ROUND',
  playlist: [
    { roundType: 'testRound', settings: { points: 10 }, multiplier: 1 },
    { roundType: 'testRound', settings: { points: 30 }, multiplier: 2 },
  ],
  match: {
    scores: [
      { team: 'RED', name: 'Rot', points: 10 },
      { team: 'BLUE', name: 'Blau', points: 0 },
    ],
    round: {
      number: 2,
      count: 2,
      multiplier: 2,
      roundType: 'testRound',
      timeLimitStart: 995_000,
      deadline: 1_015_000,
      atTurn: ['Anna', 'Cleo', 'Ben'],
      everyoneAtTurn: true,
      allowedActions: [],
      content: { firstBuzzer: null },
    },
    winner: null,
    upcoming: null,
    ready: [],
    pause: null,
    roundSkipped: false,
  },
}

const roundBreakSeenByAScreen: RoomView = {
  ...roundSeenByAScreen,
  phase: 'ROUND_BREAK',
  match: {
    ...roundSeenByAScreen.match!,
    round: { ...roundSeenByAScreen.match!.round, number: 1, content: { firstBuzzer: 'Anna' } },
    upcoming: {
      number: 2,
      count: 2,
      roundType: 'testRound',
      settings: { points: 30 },
      multiplier: 2,
    },
    ready: ['Anna'],
  },
}

function playersIn(team: string) {
  return within(screen.getByRole('region', { name: `Team ${team}` }))
    .getAllByTestId('nickname')
    .map((nickname) => nickname.textContent)
}

describe('SpectatorPage', () => {
  it('shows in the lobby the room code and the address to join large, and the players by team', () => {
    render(<SpectatorPage room={lobbySeenByAScreen} serverClockOffset={0} />)

    const invitation = screen.getByRole('region', { name: 'Einladung' })
    expect(within(invitation).getByText('K7PQM')).toHaveClass('font-display')
    expect(invitation).toHaveTextContent('http://localhost:3000/r/K7PQM')
    expect(playersIn('Rot')).toEqual(['Anna', 'Cleo'])
    expect(playersIn('Blau')).toEqual(['Ben'])
  })

  it('shows during a round the score, which round of how many with its multiplier, the content of the round, who is at turn and the remaining time', () => {
    vi.useFakeTimers({ now: 1_000_000 })
    try {
      render(<SpectatorPage room={roundSeenByAScreen} serverClockOffset={0} />)

      expect(screen.getByRole('region', { name: 'Punktestand' })).toHaveTextContent(
        /Rot\s*10.*Blau\s*0/,
      )
      expect(screen.getByText('Runde 2 von 2')).toBeInTheDocument()
      expect(screen.getByText('Zählt ×2')).toBeInTheDocument()
      expect(screen.getByRole('region', { name: 'Runde' })).toHaveTextContent('Wer buzzert zuerst?')
      expect(screen.getByText('Am Zug: alle')).toBeInTheDocument()
      expect(screen.getByRole('timer', { name: 'Restzeit' })).toHaveTextContent('15 s')
    } finally {
      vi.useRealTimers()
    }
  })

  it('stands on the studio stage in the lobby as during a round', () => {
    const { rerender } = render(<SpectatorPage room={lobbySeenByAScreen} serverClockOffset={0} />)
    expect(
      within(screen.getByTestId('stage')).getByRole('main', { name: 'Zuschaueransicht' }),
    ).toBeInTheDocument()

    rerender(<SpectatorPage room={roundSeenByAScreen} serverClockOffset={0} />)
    expect(
      within(screen.getByTestId('stage')).getByRole('main', { name: 'Zuschaueransicht' }),
    ).toBeInTheDocument()
  })

  it('offers neither buzzer nor input field nor admin functions while a round runs', () => {
    render(<SpectatorPage room={roundSeenByAScreen} serverClockOffset={0} />)

    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(screen.queryByRole('spinbutton')).not.toBeInTheDocument()
    expect(
      screen.queryByRole('region', { name: 'Bedienleiste Raum-Admin' }),
    ).not.toBeInTheDocument()
  })

  it('keeps showing the room code while a round runs', () => {
    render(<SpectatorPage room={roundSeenByAScreen} serverClockOffset={0} />)

    expect(screen.getByRole('region', { name: 'Raum-Code' })).toHaveTextContent('K7PQM')
  })

  it('shows in the round break the score, the next round and who is ready, but no way to declare ready', () => {
    render(<SpectatorPage room={roundBreakSeenByAScreen} serverClockOffset={0} />)

    expect(screen.getByRole('region', { name: 'Punktestand' })).toHaveTextContent(
      /Rot\s*10.*Blau\s*0/,
    )
    const upcoming = screen.getByRole('region', { name: 'Als Nächstes' })
    expect(upcoming).toHaveTextContent('Runde 2 von 2')
    expect(upcoming).toHaveTextContent('Testrunde')
    expect(upcoming).toHaveTextContent('30 Punkte')
    expect(upcoming).toHaveTextContent('Zählt ×2')
    expect(screen.getByText('Bereit: Anna')).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Raum-Code' })).toHaveTextContent('K7PQM')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('says when the evening is paused, in a round as in the round break', () => {
    const pause = { since: 1_000_000, missingTeams: [], forMissingTeam: false }
    for (const room of [roundSeenByAScreen, roundBreakSeenByAScreen]) {
      const { unmount } = render(
        <SpectatorPage
          room={{ ...room, match: { ...room.match!, pause } }}
          serverClockOffset={0}
        />,
      )

      expect(screen.getByRole('status')).toHaveTextContent('Das Spiel ist angehalten.')
      unmount()
    }
  })

  it('names nobody at turn while the game is paused', () => {
    const match = roundSeenByAScreen.match!
    render(
      <SpectatorPage
        room={{
          ...roundSeenByAScreen,
          match: {
            ...match,
            round: { ...match.round, atTurn: [], everyoneAtTurn: false },
            pause: { since: 1_000_000, missingTeams: [], forMissingTeam: false },
          },
        }}
        serverClockOffset={0}
      />,
    )

    expect(screen.queryByText(/Am Zug/)).toBeNull()
  })

  it('shows the result of the evening with the winner, the score and the last round', () => {
    render(
      <SpectatorPage
        room={{
          ...roundSeenByAScreen,
          phase: 'RESULT',
          match: {
            ...roundSeenByAScreen.match!,
            round: { ...roundSeenByAScreen.match!.round, content: { firstBuzzer: 'Anna' } },
            winner: 'RED',
          },
        }}
        serverClockOffset={0}
      />,
    )

    expect(screen.getByRole('heading', { name: 'Rot gewinnt' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Punktestand' })).toHaveTextContent(
      /Rot\s*10.*Blau\s*0/,
    )
    expect(screen.getByRole('region', { name: 'Letzte Runde' })).toHaveTextContent(
      'Anna war zuerst',
    )
  })

  it('puts the winning team under a spotlight in its own frame of stage lights', () => {
    render(
      <SpectatorPage
        room={{
          ...roundSeenByAScreen,
          phase: 'RESULT',
          match: { ...roundSeenByAScreen.match!, winner: 'RED' },
        }}
        serverClockOffset={0}
      />,
    )

    const red = within(screen.getByRole('group', { name: 'Rot 10' }))
    expect(red.getByTestId('winner-spotlight')).toBeInTheDocument()
    expect(red.getByTestId('stage-lights')).toBeInTheDocument()
  })

  it('shows a tie as such and says when the last round was skipped', () => {
    render(
      <SpectatorPage
        room={{
          ...roundSeenByAScreen,
          phase: 'RESULT',
          match: { ...roundSeenByAScreen.match!, winner: null, roundSkipped: true },
        }}
        serverClockOffset={0}
      />,
    )

    expect(screen.getByRole('heading', { name: 'Unentschieden' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Letzte Runde' })).toHaveTextContent(
      'Der Raum-Admin hat die Runde übersprungen.',
    )
  })

  it('waits for the room on the studio stage with the full crest', () => {
    render(<SpectatorWaitingPage code="K7PQM" />)

    const stage = screen.getByTestId('stage')
    expect(within(stage).getByRole('status')).toHaveTextContent('Verbinde mit Raum K7PQM')
    expect(
      within(within(stage).getByRole('img', { name: 'FriendsDuel' })).getByTestId('crest-banner'),
    ).toBeInTheDocument()
  })
})
