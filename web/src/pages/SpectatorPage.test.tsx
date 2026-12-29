import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { StrictMode } from 'react'
import { ShowMomentOverlays } from '@/components/ShowMomentOverlays'
import { EntrancesContext, NO_ENTRANCES } from '@/connection/entrances'
import { PreviousScoresContext } from '@/connection/previousScores'
import { ShowMomentsContext, type NumberedShowMoment } from '@/connection/showMoments'
import type { RoomView } from '@/generated/messages'
import { LookOfTheScreen } from '@/looks/LookOfTheScreen'
import type { LookId } from '@/looks/looks'
import { installFakeAudioContext, namesOf } from '@/test/FakeAudioContext'
import { ADMIN_CHOOSES, NOT_RATED, ANY_AVATAR } from '@/test/rooms'
import { SpectatorPage, SpectatorWaitingPage } from './SpectatorPage'

const lobbySeenByAScreen: RoomView = {
  type: 'roomView',
  code: 'K7PQM',
  phase: 'LOBBY',
  serverTime: 1_000_000,
  maxPlayers: 12,
  watched: false,
  directors: [],
  look: 'pixel',
  order: 'FIXED' as const,
  preview: 'SHOWN' as const,
  advance: 'AUTOMATIC' as const,
  choice: ADMIN_CHOOSES,
  ratings: NOT_RATED,
  rating: null,
  vote: null,
  playlist: [],
  roundTypes: [
    {
      botsCanPlay: false,
      thinkingBotsCanPlay: false,
      id: 'testRound',
      name: 'Testrunde',
      defaultSettings: { points: 10 },
      settingsChoices: null,
      offered: true,
      notOfferedReason: null,
      description: 'Eine Runde für die Tests, in der zuerst buzzern Punkte bringt.',
      steps: ['Erst dies.', 'Dann das.', 'Am Ende Punkte.'],
      lineup: 'EVERYONE' as const,
      level: 'BEGINNER' as const,
      minutes: 5,
    },
  ],
  teams: [
    {
      id: 'RED',
      name: 'Rot',
      players: [
        {
          bot: null,
          nickname: 'Anna',
          admin: true,
          self: false,
          connected: true,
          avatar: ANY_AVATAR,
        },
        {
          bot: null,
          nickname: 'Cleo',
          admin: false,
          self: false,
          connected: true,
          avatar: ANY_AVATAR,
        },
      ],
    },
    {
      id: 'BLUE',
      name: 'Blau',
      players: [
        {
          bot: null,
          nickname: 'Ben',
          admin: false,
          self: false,
          connected: true,
          avatar: ANY_AVATAR,
        },
      ],
    },
  ],
  match: null,
}

const roundSeenByAScreen: RoomView = {
  ...lobbySeenByAScreen,
  phase: 'ROUND',
  playlist: [
    { roundType: 'testRound', settings: { points: 10 }, multiplier: 1, hidden: false },
    { roundType: 'testRound', settings: { points: 30 }, multiplier: 2, hidden: false },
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
      signalAt: null,
      atTurn: ['Anna', 'Cleo', 'Ben'],
      everyoneAtTurn: true,
      allowedActions: [],
      content: { firstBuzzer: null },
    },
    winner: null,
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

const roundBreakSeenByAScreen: RoomView = {
  ...roundSeenByAScreen,
  phase: 'ROUND_BREAK',
  match: {
    ...roundSeenByAScreen.match!,
    round: { ...roundSeenByAScreen.match!.round!, number: 1, content: { firstBuzzer: 'Anna' } },
    upcoming: {
      number: 2,
      count: 2,
      roundType: 'testRound',
      settings: { points: 30 },
      multiplier: 2,
      hidden: false,
    },
    accepted: ['Anna'],
  },
}

function playersIn(team: string) {
  return within(screen.getByRole('region', { name: `Team ${team}` }))
    .getAllByTestId('nickname')
    .map((nickname) => nickname.textContent)
}

const roundOfMarcAndLea: RoomView = {
  ...roundSeenByAScreen,
  teams: [
    {
      id: 'RED',
      name: 'Rot',
      players: [
        {
          bot: null,
          nickname: 'Marc',
          admin: true,
          self: false,
          connected: true,
          avatar: ANY_AVATAR,
        },
        {
          bot: null,
          nickname: 'Anna',
          admin: false,
          self: false,
          connected: true,
          avatar: ANY_AVATAR,
        },
      ],
    },
    {
      id: 'BLUE',
      name: 'Blau',
      players: [
        {
          bot: null,
          nickname: 'Lea',
          admin: false,
          self: false,
          connected: true,
          avatar: ANY_AVATAR,
        },
        {
          bot: null,
          nickname: 'Ben',
          admin: false,
          self: false,
          connected: true,
          avatar: ANY_AVATAR,
        },
      ],
    },
  ],
}

function withAtTurn(room: RoomView, atTurn: string[], everyoneAtTurn = false): RoomView {
  const match = room.match!
  return { ...room, match: { ...match, round: { ...match.round!, atTurn, everyoneAtTurn } } }
}

function spotlitFigures() {
  return screen
    .queryAllByTestId('podium-spotlight')
    .map((spotlight) =>
      within(spotlight.closest('li')!).getByRole('img').getAttribute('aria-label'),
    )
}

describe('SpectatorPage', () => {
  it('shows in the lobby the room code and the address to join large, and the players by team', () => {
    render(<SpectatorPage room={lobbySeenByAScreen} serverClockOffset={0} />)

    const invitation = screen.getByRole('region', { name: 'Einladung' })
    expect(within(invitation).getByText('K7PQM')).toBeInTheDocument()
    expect(invitation).toHaveTextContent('http://localhost:3000/r/K7PQM')
    expect(playersIn('Rot')).toEqual(['Anna', 'Cleo'])
    expect(playersIn('Blau')).toEqual(['Ben'])
  })

  it('stands in the lobby the joined players on the podiums of their teams and a sign with the room code and the address to join', () => {
    render(<SpectatorPage room={lobbySeenByAScreen} serverClockOffset={0} />)

    const invitation = screen.getByRole('region', { name: 'Einladung' })
    expect(invitation).toHaveTextContent('K7PQM')
    expect(invitation).toHaveTextContent('http://localhost:3000/r/K7PQM')
    for (const team of ['Rot', 'Blau']) {
      const podium = screen.getByRole('region', { name: `Team ${team}` })
      expect(within(podium).getByTestId('podium-desk')).toHaveTextContent(team)
    }
    expect(screen.queryByRole('region', { name: 'Punktestand' })).toBeNull()
  })

  it('shows in the lobby the games of the evening on the wall, without their settings', () => {
    render(
      <SpectatorPage
        room={{
          ...lobbySeenByAScreen,
          playlist: [
            { roundType: 'tabooRound', settings: null, multiplier: 1, hidden: false },
            { roundType: null, settings: null, multiplier: 3, hidden: true },
          ],
        }}
        serverClockOffset={0}
      />,
    )

    const games = within(
      within(screen.getByTestId('studio-wall')).getByRole('region', { name: 'Playlist' }),
    ).getAllByRole('listitem')
    expect(games).toHaveLength(2)
    expect(games[0]).not.toHaveTextContent('×1')
    expect(games[1]).toHaveTextContent('2. Verdecktes Spiel×3')
  })

  it('tells in the lobby how many games follow when they do not all fit the wall', () => {
    const game = { roundType: 'tabooRound', settings: null, multiplier: 1, hidden: false }
    render(
      <SpectatorPage
        room={{ ...lobbySeenByAScreen, playlist: Array.from({ length: 15 }, () => game) }}
        serverClockOffset={0}
      />,
    )

    const games = within(screen.getByRole('region', { name: 'Playlist' })).getAllByRole('listitem')
    expect(games).toHaveLength(12)
    expect(games[11]).toHaveTextContent('… und 4 weitere')
  })

  it('shows in the lobby the figure of every player named after the player', () => {
    render(<SpectatorPage room={lobbySeenByAScreen} serverClockOffset={0} />)

    const red = screen.getByRole('region', { name: 'Team Rot' })
    expect(within(red).getByRole('img', { name: 'Anna' })).toBeInTheDocument()
    expect(within(red).getByRole('img', { name: 'Cleo' })).toBeInTheDocument()
    const blue = screen.getByRole('region', { name: 'Team Blau' })
    expect(within(blue).getByRole('img', { name: 'Ben' })).toBeInTheDocument()
  })

  it('lets the figure of a player who just joined jump onto the stage while the others bob', () => {
    render(
      <EntrancesContext value={{ ...NO_ENTRANCES, players: ['Cleo'] }}>
        <SpectatorPage room={lobbySeenByAScreen} serverClockOffset={0} />
      </EntrancesContext>,
    )

    const motionOf = (nickname: string) =>
      within(screen.getByRole('img', { name: nickname })).getByTestId('avatar-motion')
    expect(motionOf('Cleo')).toHaveClass('motion-safe:animate-avatar-jump')
    expect(motionOf('Anna')).toHaveClass('motion-safe:animate-avatar-bob')
    expect(motionOf('Ben')).toHaveClass('motion-safe:animate-avatar-bob')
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

  it('stands during a round the podiums of both teams with figures and points around the round view', () => {
    render(<SpectatorPage room={roundSeenByAScreen} serverClockOffset={0} />)

    const red = within(screen.getByRole('region', { name: 'Team Rot' }))
    expect(red.getAllByRole('img').map((figure) => figure.getAttribute('aria-label'))).toEqual([
      'Anna',
      'Cleo',
    ])
    expect(screen.getByRole('group', { name: 'Rot 10' })).toHaveTextContent('10')
    const blue = within(screen.getByRole('region', { name: 'Team Blau' }))
    expect(blue.getByRole('img', { name: 'Ben' })).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Blau 0' })).toHaveTextContent('0')
    const roundView = screen.getByTestId('round-view')
    expect(roundView).toBe(screen.getByRole('region', { name: 'Runde' }))
    expect(roundView).toHaveTextContent('Wer buzzert zuerst?')
    expect(within(roundView).queryByRole('img')).toBeNull()
  })

  it('puts the figure of Marc under the spotlight when only he is at turn, and no other figure', () => {
    render(<SpectatorPage room={withAtTurn(roundOfMarcAndLea, ['Marc'])} serverClockOffset={0} />)

    expect(spotlitFigures()).toEqual(['Marc'])
  })

  it('puts both figures under the spotlight when one player of each team is at turn', () => {
    render(
      <SpectatorPage room={withAtTurn(roundOfMarcAndLea, ['Marc', 'Lea'])} serverClockOffset={0} />,
    )

    expect(spotlitFigures()).toEqual(['Marc', 'Lea'])
  })

  it('moves the spotlight from Marc to Lea when Lea comes to turn and Marc no longer is', () => {
    const { rerender } = render(
      <SpectatorPage room={withAtTurn(roundOfMarcAndLea, ['Marc'])} serverClockOffset={0} />,
    )

    rerender(<SpectatorPage room={withAtTurn(roundOfMarcAndLea, ['Lea'])} serverClockOffset={0} />)

    expect(spotlitFigures()).toEqual(['Lea'])
  })

  it('puts no single figure under the spotlight when all players are at turn', () => {
    render(
      <SpectatorPage
        room={withAtTurn(roundOfMarcAndLea, ['Marc', 'Anna', 'Lea', 'Ben'], true)}
        serverClockOffset={0}
      />,
    )

    expect(spotlitFigures()).toEqual([])
  })

  it('puts no figure under the spotlight while the game is paused, until it goes on', () => {
    const marcAtTurn = withAtTurn(roundOfMarcAndLea, ['Marc'])
    const pause = {
      since: 1_000_000,
      missingTeams: [],
      forMissingTeam: false,
      intro: false,
      reading: false,
      standings: false,
      introEndsAt: null,
      greetingStartsAt: null,
      greetings: [],
      endsAt: null,
    }
    const { rerender } = render(<SpectatorPage room={marcAtTurn} serverClockOffset={0} />)

    rerender(
      <SpectatorPage
        room={{ ...marcAtTurn, match: { ...marcAtTurn.match!, pause } }}
        serverClockOffset={0}
      />,
    )
    expect(spotlitFigures()).toEqual([])

    rerender(<SpectatorPage room={marcAtTurn} serverClockOffset={0} />)
    expect(spotlitFigures()).toEqual(['Marc'])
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

    // Only the full screen and the CRT filter are left.
    expect(
      screen.getAllByRole('button').map((button) => button.getAttribute('aria-label')),
    ).toEqual(['Vollbild', 'CRT-Filter ausschalten'])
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
    expect(acceptancesIn(upcoming)).toEqual(['Anna bereit', 'Cleo ausstehend', 'Ben ausstehend'])
    expect(screen.getByRole('region', { name: 'Raum-Code' })).toHaveTextContent('K7PQM')
    // The switch of the CRT filter is the only one.
    expect(screen.getByRole('button')).toHaveAccessibleName('CRT-Filter ausschalten')
  })

  it('says when the evening is paused, in a round as in the round break', () => {
    const pause = {
      since: 1_000_000,
      missingTeams: [],
      forMissingTeam: false,
      intro: false,
      reading: false,
      standings: false,
      introEndsAt: null,
      greetingStartsAt: null,
      greetings: [],
      endsAt: null,
    }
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
            round: { ...match.round!, atTurn: [], everyoneAtTurn: false },
            pause: {
              since: 1_000_000,
              missingTeams: [],
              forMissingTeam: false,
              intro: false,
              reading: false,
              standings: false,
              introEndsAt: null,
              greetingStartsAt: null,
              greetings: [],
              endsAt: null,
            },
          },
        }}
        serverClockOffset={0}
      />,
    )

    expect(screen.queryByText(/Am Zug/)).toBeNull()
  })

  it('names nobody at turn and leaves no empty label while nobody is at turn and no time runs', () => {
    const match = roundSeenByAScreen.match!
    render(
      <SpectatorPage
        room={{
          ...withAtTurn(roundSeenByAScreen, []),
          match: {
            ...match,
            round: { ...match.round!, atTurn: [], everyoneAtTurn: false, deadline: null },
          },
        }}
        serverClockOffset={0}
      />,
    )

    expect(screen.queryByText(/Am Zug/)).toBeNull()
    expect(screen.getByTestId('round-footer')).toHaveClass('invisible')
  })

  it('says that the round goes on by itself when time runs while nobody is at turn', () => {
    render(<SpectatorPage room={withAtTurn(roundSeenByAScreen, [])} serverClockOffset={0} />)

    expect(screen.queryByText(/Am Zug/)).toBeNull()
    expect(screen.getByTestId('round-footer')).toHaveTextContent('Gleich geht es weiter')
    expect(screen.getByRole('timer', { name: 'Restzeit' })).toBeInTheDocument()
  })

  it('lets the band announcing the round lie over the head of the wall, never over the round view', () => {
    render(
      <ShowMomentsContext
        value={[{ id: 1, moment: { type: 'roundStarted', number: 2, count: 2 } }]}
      >
        <SpectatorPage room={roundSeenByAScreen} serverClockOffset={0} />
      </ShowMomentsContext>,
    )

    const head = screen.getByTestId('round-head')
    expect(within(head).getByTestId('round-start-band')).toBeInTheDocument()
    expect(within(head).getByText('Runde 2 von 2')).toBeInTheDocument()
    expect(head.compareDocumentPosition(screen.getByTestId('round-view'))).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    )
  })

  it('stands the teams on platforms as high as their points right after a game, then announces the next one', () => {
    const { rerender } = render(
      <SpectatorPage room={roundBreakSeenByAScreen} serverClockOffset={0} standings />,
    )

    const platforms = screen.getAllByTestId('platform')
    expect(platforms.map((platform) => platform.style.getPropertyValue('--rise'))).toEqual([
      '1',
      '0',
    ])
    expect(screen.getByRole('region', { name: 'Als Nächstes' })).toHaveTextContent('Testrunde')
    expect(screen.queryByRole('list', { name: 'So geht’s' })).toBeNull()

    rerender(<SpectatorPage room={roundBreakSeenByAScreen} serverClockOffset={0} />)
    expect(screen.queryByTestId('platform')).toBeNull()
    expect(screen.getByRole('list', { name: 'So geht’s' })).toBeInTheDocument()
  })

  it('shows on the standings that the wheel picks the next game', () => {
    const open = {
      ...roundBreakSeenByAScreen,
      match: { ...roundBreakSeenByAScreen.match!, upcoming: null },
    }
    render(<SpectatorPage room={open} serverClockOffset={0} standings />)

    expect(screen.getAllByRole('region', { name: 'Als Nächstes' })).toHaveLength(1)
    expect(screen.getByText('Das Glücksrad entscheidet')).toBeInTheDocument()
  })

  it('shows the result of the evening with the winner and the final score, without leftovers of the last round', () => {
    render(
      <SpectatorPage
        room={{
          ...roundSeenByAScreen,
          phase: 'RESULT',
          match: {
            ...roundSeenByAScreen.match!,
            round: { ...roundSeenByAScreen.match!.round!, content: { firstBuzzer: 'Anna' } },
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
    expect(screen.getByRole('region', { name: 'Ergebnis' })).toHaveTextContent(
      'Endstand: Rot 10 · Blau 0',
    )
    expect(screen.queryByText('Anna war zuerst')).toBeNull()
    expect(screen.queryByRole('region', { name: 'Letzte Runde' })).toBeNull()
  })

  it('lets the figures of the winning team rejoice and those of the losing team look sad on the result, whatever scored last', () => {
    render(
      <PreviousScoresContext value={{ RED: 10, BLUE: 0 }}>
        <ShowMomentsContext
          value={[{ id: 1, moment: { type: 'scoreChanged', team: 'BLUE', points: 5 } }]}
        >
          <SpectatorPage
            room={{
              ...roundSeenByAScreen,
              phase: 'RESULT',
              match: { ...roundSeenByAScreen.match!, winner: 'RED' },
            }}
            serverClockOffset={0}
          />
        </ShowMomentsContext>
      </PreviousScoresContext>,
    )

    expect(screen.getByRole('img', { name: 'Anna' })).toHaveAttribute('data-mood', 'happy')
    expect(screen.getByRole('img', { name: 'Cleo' })).toHaveAttribute('data-mood', 'happy')
    expect(screen.getByRole('img', { name: 'Ben' })).toHaveAttribute('data-mood', 'sad')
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
    expect(red.getByTestId('lit-panel')).toBeInTheDocument()
  })

  it('stands both podiums in the result and highlights the podium of the winning team blue', () => {
    render(
      <SpectatorPage
        room={{
          ...roundSeenByAScreen,
          phase: 'RESULT',
          match: {
            ...roundSeenByAScreen.match!,
            scores: [
              { team: 'RED', name: 'Rot', points: 10 },
              { team: 'BLUE', name: 'Blau', points: 30 },
            ],
            winner: 'BLUE',
          },
        }}
        serverClockOffset={0}
      />,
    )

    const red = within(screen.getByRole('region', { name: 'Team Rot' }))
    const blue = within(screen.getByRole('region', { name: 'Team Blau' }))
    expect(red.getByRole('group', { name: 'Rot 10' })).toBeInTheDocument()
    expect(red.queryByTestId('lit-panel')).toBeNull()
    expect(red.queryByTestId('winner-spotlight')).toBeNull()
    const winner = within(blue.getByRole('group', { name: 'Blau 30' }))
    expect(winner.getByTestId('lit-panel')).toBeInTheDocument()
    expect(winner.getByTestId('winner-spotlight')).toBeInTheDocument()
    expect(winner.getByRole('img', { name: 'Pokal' })).toBeInTheDocument()
  })

  it('shows a tie as such, with both teams happy and no word on the skipped last round', () => {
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
    expect(screen.queryByText('Der Raum-Admin hat die Runde übersprungen.')).toBeNull()
    for (const nickname of ['Anna', 'Cleo', 'Ben']) {
      expect(screen.getByRole('img', { name: nickname })).toHaveAttribute('data-mood', 'happy')
    }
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

function renderLobbyOfH9X4KIn(look: LookId) {
  render(
    <LookOfTheScreen look={look}>
      <SpectatorPage room={{ ...lobbySeenByAScreen, code: 'H9X4K' }} serverClockOffset={0} />
    </LookOfTheScreen>,
  )
  return screen.getByRole('region', { name: 'Einladung' })
}

describe('SpectatorPage lobby', () => {
  it('stands every character of the room code H9X4K on a plate of its own below the steps to join and above the address, with the QR code between steps and plates, and gives screen readers the code as one word', () => {
    const invitation = renderLobbyOfH9X4KIn('pixel')

    const plates = within(invitation).getAllByTestId('code-plate')
    expect(plates.map((plate) => plate.textContent)).toEqual(['H', '9', 'X', '4', 'K'])
    for (const plate of plates) {
      expect(plate).toHaveAttribute('aria-hidden', 'true')
    }
    expect(within(invitation).getByText('H9X4K')).toHaveClass('sr-only')
    const steps = within(within(invitation).getByRole('list', { name: 'So geht’s' }))
      .getAllByRole('listitem')
      .map((step) => step.textContent)
    expect(steps).toEqual(['1Handy zücken', '2QR-Code scannen', '3Team wählen'])
    const address = within(invitation).getByText('http://localhost:3000/r/H9X4K')
    expect(within(invitation).getByRole('list').compareDocumentPosition(plates[0])).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    )
    const qrCode = within(invitation).getByRole('img', { name: 'QR-Code mit dem Einladungslink' })
    expect(within(invitation).getByRole('list').compareDocumentPosition(qrCode)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    )
    expect(qrCode.compareDocumentPosition(plates[0])).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    expect(plates[4].compareDocumentPosition(address)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })
})

const BEN_BUZZED: NumberedShowMoment = {
  id: 1,
  moment: {
    type: 'roundEffect',
    roundType: 'testRound',
    effect: { type: 'buzzed', player: 'Ben' },
  },
}

function watching(room: RoomView, showMoments: NumberedShowMoment[]) {
  return (
    <ShowMomentsContext value={showMoments}>
      <SpectatorPage room={room} serverClockOffset={0} />
      <ShowMomentOverlays teams={room.teams} large />
    </ShowMomentsContext>
  )
}

function renderWatching(room: RoomView, showMoments: NumberedShowMoment[]) {
  const page = render(watching(room, showMoments))
  return {
    unmount: page.unmount,
    receive(room: RoomView, showMoments: NumberedShowMoment[]) {
      page.rerender(watching(room, showMoments))
    },
  }
}

function soundsPlayed() {
  return namesOf(window.playedSounds)
}

describe('SpectatorPage sound', () => {
  afterEach(() => {
    Reflect.deleteProperty(window, 'AudioContext')
    window.localStorage.clear()
  })

  it('plays the buzzer sound once when a player buzzes', () => {
    installFakeAudioContext({ startsRunning: true })
    const television = renderWatching(roundSeenByAScreen, [])

    television.receive(roundSeenByAScreen, [BEN_BUZZED])
    television.receive(roundSeenByAScreen, [BEN_BUZZED])

    expect(soundsPlayed()).toEqual(['buzzer'])
  })

  it('plays the round start sound once when a new round begins', () => {
    installFakeAudioContext({ startsRunning: true })
    const television = renderWatching(roundBreakSeenByAScreen, [])

    const roundStarted: NumberedShowMoment = {
      id: 1,
      moment: { type: 'roundStarted', number: 2, count: 2 },
    }
    television.receive(roundSeenByAScreen, [roundStarted])
    television.receive(roundSeenByAScreen, [roundStarted])

    expect(soundsPlayed()).toEqual(['roundStart'])
  })

  it('plays the points sound once when a team scores', async () => {
    installFakeAudioContext({ startsRunning: true })
    const television = renderWatching(roundSeenByAScreen, [])

    const blueScored: NumberedShowMoment = {
      id: 1,
      moment: { type: 'scoreChanged', team: 'BLUE', points: 30 },
    }
    television.receive(roundBreakSeenByAScreen, [blueScored])
    television.receive(roundBreakSeenByAScreen, [blueScored])

    await waitFor(() => expect(soundsPlayed()).toEqual(['points']))
  })

  it('plays the fanfare once when the result appears after the last round', () => {
    installFakeAudioContext({ startsRunning: true })
    const television = renderWatching(roundSeenByAScreen, [])

    const redWon: NumberedShowMoment = { id: 1, moment: { type: 'eveningFinished', winner: 'RED' } }
    const result: RoomView = {
      ...roundSeenByAScreen,
      phase: 'RESULT',
      match: { ...roundSeenByAScreen.match!, winner: 'RED' },
    }
    television.receive(result, [redWon])
    television.receive(result, [redWon])

    expect(soundsPlayed()).toEqual(['fanfare'])
  })

  it('plays the tone a round type gives to its effect once, such as a lit field', () => {
    installFakeAudioContext({ startsRunning: true })
    const television = renderWatching(roundSeenByAScreen, [])

    const greenLit: NumberedShowMoment = {
      id: 1,
      moment: {
        type: 'roundEffect',
        roundType: 'colourSequence',
        effect: { type: 'padLit', pad: 'GREEN', step: 1 },
      },
    }
    television.receive(roundSeenByAScreen, [greenLit])
    television.receive(roundSeenByAScreen, [greenLit])

    expect(soundsPlayed()).toEqual(['square'])
  })

  it('shows the current game on first opening and asks visibly for a touch or click to switch the sound on', () => {
    installFakeAudioContext({ startsRunning: false })

    renderWatching(roundSeenByAScreen, [])

    expect(screen.getByRole('region', { name: 'Runde' })).toHaveTextContent('Wer buzzert zuerst?')
    expect(screen.getByText('Ton an – einmal klicken oder tippen')).toBeVisible()
  })

  it('lets the request disappear after one click on the view, and the following show moments are heard', async () => {
    installFakeAudioContext({ startsRunning: false })
    const television = renderWatching(roundSeenByAScreen, [])

    await userEvent.click(screen.getByRole('main', { name: 'Zuschaueransicht' }))

    expect(screen.queryByText('Ton an – einmal klicken oder tippen')).not.toBeInTheDocument()
    television.receive(roundSeenByAScreen, [BEN_BUZZED])
    expect(soundsPlayed()).toEqual(['buzzer'])
  })

  it('shows the buzzer and the new state without playing a sound while nobody switched the sound on', () => {
    installFakeAudioContext({ startsRunning: false })
    const television = renderWatching(roundSeenByAScreen, [])

    television.receive(roundBreakSeenByAScreen, [BEN_BUZZED])

    expect(screen.getByTestId('shockwave')).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Als Nächstes' })).toHaveTextContent('Runde 2 von 2')
    expect(soundsPlayed()).toEqual([])
  })

  it('does not play the sound for a buzzer that came before the sound was switched on', async () => {
    installFakeAudioContext({ startsRunning: false })
    const television = renderWatching(roundSeenByAScreen, [])
    television.receive(roundSeenByAScreen, [BEN_BUZZED])

    await userEvent.click(screen.getByRole('main', { name: 'Zuschaueransicht' }))
    television.receive(roundSeenByAScreen, [BEN_BUZZED])

    expect(soundsPlayed()).toEqual([])
  })

  it('does not ask for a touch when the browser allows sound without one', () => {
    installFakeAudioContext({ startsRunning: true })

    renderWatching(roundSeenByAScreen, [])

    expect(screen.getByRole('main', { name: 'Zuschaueransicht' })).toBeInTheDocument()
    expect(screen.queryByText('Ton an – einmal klicken oder tippen')).not.toBeInTheDocument()
  })

  it('plays no sound once muted, but shows the buzzer as always', async () => {
    installFakeAudioContext({ startsRunning: true })
    const television = renderWatching(roundSeenByAScreen, [])
    await userEvent.click(screen.getByRole('button', { name: 'Ton stumm schalten' }))

    television.receive(roundSeenByAScreen, [BEN_BUZZED])

    expect(soundsPlayed()).toEqual([])
    expect(screen.getByTestId('shockwave')).toBeInTheDocument()
  })

  it('stays muted on this device after a reload and then does not ask to switch the sound on', async () => {
    installFakeAudioContext({ startsRunning: true })
    const television = renderWatching(roundSeenByAScreen, [])
    await userEvent.click(screen.getByRole('button', { name: 'Ton stumm schalten' }))
    television.unmount()
    installFakeAudioContext({ startsRunning: false })

    renderWatching(roundSeenByAScreen, [])

    expect(screen.getByRole('button', { name: 'Ton einschalten' })).toBeInTheDocument()
    expect(screen.queryByText('Ton an – einmal klicken oder tippen')).not.toBeInTheDocument()
  })

  it('switches the sound on with the same click that unmutes it', async () => {
    window.localStorage.setItem('friendsduel.spectatorMuted', 'true')
    installFakeAudioContext({ startsRunning: false })
    const television = renderWatching(roundSeenByAScreen, [])

    await userEvent.click(screen.getByRole('button', { name: 'Ton einschalten' }))
    television.receive(roundSeenByAScreen, [BEN_BUZZED])

    expect(screen.queryByText('Ton an – einmal klicken oder tippen')).not.toBeInTheDocument()
    expect(soundsPlayed()).toEqual(['buzzer'])
  })

  it('only switches the sound on, without muting it, when the click asking for sound hits the mute switch', async () => {
    installFakeAudioContext({ startsRunning: false })
    const television = renderWatching(roundSeenByAScreen, [])

    await userEvent.click(screen.getByRole('button', { name: 'Ton stumm schalten' }))
    television.receive(roundSeenByAScreen, [BEN_BUZZED])

    expect(screen.queryByText('Ton an – einmal klicken oder tippen')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Ton stumm schalten' })).toBeInTheDocument()
    expect(soundsPlayed()).toEqual(['buzzer'])
  })

  it('offers neither the request nor the mute switch in a browser without Web Audio', () => {
    renderWatching(roundSeenByAScreen, [BEN_BUZZED])

    expect(screen.queryByText('Ton an – einmal klicken oder tippen')).not.toBeInTheDocument()
    // Only the full screen and the CRT filter are left.
    expect(
      screen.getAllByRole('button').map((button) => button.getAttribute('aria-label')),
    ).toEqual(['Vollbild', 'CRT-Filter ausschalten'])
  })

  it('leaves no audio open once the spectator view is left, also when React mounts it twice', () => {
    installFakeAudioContext({ startsRunning: true })
    const page = render(
      <StrictMode>
        <SpectatorPage room={roundSeenByAScreen} serverClockOffset={0} />
      </StrictMode>,
    )
    expect(window.openAudioContexts).toBe(1)

    page.unmount()

    expect(window.openAudioContexts).toBe(0)
  })
})

const ESTIMATION_DUEL = {
  botsCanPlay: true,
  thinkingBotsCanPlay: false,
  id: 'estimationDuel',
  name: 'Schätzduell',
  defaultSettings: {},
  settingsChoices: null,
  offered: true,
  notOfferedReason: null,
  description: 'Gesucht ist eine Zahl, und alle schätzen gleichzeitig und geheim.',
  steps: [
    'Eine Frage mit einer Zahl als Antwort erscheint.',
    'Alle tippen gleichzeitig und geheim ihre Schätzung.',
    'Die nächste Schätzung holt die Punkte für ihr Team.',
  ],
  lineup: 'EVERYONE' as const,
  level: 'BEGINNER' as const,
  minutes: 5,
}

const FIVE_QUESTIONS_30_SECONDS = {
  questions: 5,
  pack: null,
  packName: null,
  secondsToEstimate: 30,
  points: 10,
  bullseyeBonus: 5,
}

const breakBeforeTheEstimationDuelAsRound2Of5: RoomView = {
  ...roundBreakSeenByAScreen,
  roundTypes: [...roundBreakSeenByAScreen.roundTypes, ESTIMATION_DUEL],
  playlist: [
    { roundType: 'testRound', settings: { points: 10 }, multiplier: 1, hidden: false },
    {
      roundType: 'estimationDuel',
      settings: FIVE_QUESTIONS_30_SECONDS,
      multiplier: 1,
      hidden: false,
    },
    { roundType: 'testRound', settings: { points: 10 }, multiplier: 1, hidden: false },
    { roundType: 'testRound', settings: { points: 10 }, multiplier: 1, hidden: false },
    { roundType: 'testRound', settings: { points: 10 }, multiplier: 1, hidden: false },
  ],
  match: {
    ...roundBreakSeenByAScreen.match!,
    round: { ...roundBreakSeenByAScreen.match!.round!, number: 1, count: 5 },
    upcoming: {
      number: 2,
      count: 5,
      roundType: 'estimationDuel',
      settings: FIVE_QUESTIONS_30_SECONDS,
      multiplier: 1,
      hidden: false,
    },
    accepted: [],
  },
}

describe('SpectatorPage announcement card', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('shows the card of the estimation duel as round 2 of 5 with its example, how it goes and its settings, the host announcing it, and no button to accept', () => {
    // The host has his place between the desks of a television; a small screen has none.
    vi.stubGlobal('matchMedia', () => ({
      matches: true,
      addEventListener: () => {},
      removeEventListener: () => {},
    }))
    render(<SpectatorPage room={breakBeforeTheEstimationDuelAsRound2Of5} serverClockOffset={0} />)

    const card = screen.getByRole('region', { name: 'Als Nächstes' })
    expect(card).toHaveTextContent('Runde 2 von 5')
    expect(within(card).getByRole('heading', { name: 'Schätzduell' })).toBeInTheDocument()
    expect(within(card).getByRole('figure', { name: 'Beispiel' })).toBeInTheDocument()
    expect(card).toHaveTextContent(ESTIMATION_DUEL.description)
    expect(
      within(within(card).getByRole('list', { name: 'So geht’s' })).getAllByRole('listitem'),
    ).toHaveLength(3)
    expect(card).toHaveTextContent(ESTIMATION_DUEL.steps[1])
    expect(card).toHaveTextContent('5 Fragen · alle Pakete · 30 s · 10 Punkte · Bonus 5')
    expect(screen.getByRole('img', { name: 'Moderator' })).toBeInTheDocument()
    expect(screen.getByTestId('host-announcement')).toHaveTextContent('Schätzduell')
    expect(screen.queryByRole('button', { name: 'Annehmen' })).not.toBeInTheDocument()
  })

  it('shows Anna, Ben and Carla as ready and Dennis as pending once the first three accepted', () => {
    render(
      <SpectatorPage
        room={{
          ...breakBeforeTheEstimationDuelAsRound2Of5,
          teams: teamsOf(['Anna', 'Ben'], ['Carla', 'Dennis']),
          match: {
            ...breakBeforeTheEstimationDuelAsRound2Of5.match!,
            accepted: ['Anna', 'Ben', 'Carla'],
          },
        }}
        serverClockOffset={0}
      />,
    )

    expect(acceptancesIn(screen.getByRole('region', { name: 'Als Nächstes' }))).toEqual([
      'Anna bereit',
      'Ben bereit',
      'Carla bereit',
      'Dennis ausstehend',
    ])
  })
})

function teamsOf(red: string[], blue: string[]): RoomView['teams'] {
  const players = (nicknames: string[]) =>
    nicknames.map((nickname) => ({
      bot: null,
      nickname,
      admin: false,
      self: false,
      connected: true,
      avatar: ANY_AVATAR,
    }))
  return [
    { id: 'RED', name: 'Rot', players: players(red) },
    { id: 'BLUE', name: 'Blau', players: players(blue) },
  ]
}

function acceptancesIn(card: HTMLElement) {
  return within(within(card).getByRole('list', { name: 'Zusagen' }))
    .getAllByRole('listitem')
    .map((item) => item.textContent)
}
