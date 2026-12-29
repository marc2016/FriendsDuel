import { render, screen, within } from '@testing-library/react'
import type { RoomView } from '@/generated/messages'
import { SpectatorPage } from '@/pages/SpectatorPage'
import { ROUND_TYPE_BLOCKS, type RoundContent, type SpectatorViewProps } from '@/rounds/roundTypes'
import { ADMIN_CHOOSES, NOT_RATED, ANY_AVATAR } from '@/test/rooms'
import { SpectatorStage } from './SpectatorStage'

function BoardSpectatorView({ content }: SpectatorViewProps) {
  return <p>Brett mit {(content as { answers: number }).answers} Antworten</p>
}

function roundOf(roundType: string, content: RoundContent): RoomView {
  return {
    type: 'roomView',
    code: 'K7PQM',
    phase: 'ROUND',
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
    roundTypes: [],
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
    match: {
      scores: [
        { team: 'RED', name: 'Rot', points: 10 },
        { team: 'BLUE', name: 'Blau', points: 20 },
      ],
      round: {
        number: 1,
        count: 2,
        multiplier: 1,
        roundType,
        timeLimitStart: null,
        deadline: null,
        signalAt: null,
        atTurn: [],
        everyoneAtTurn: false,
        allowedActions: [],
        content,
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
}

describe('SpectatorStage', () => {
  beforeEach(() => {
    ROUND_TYPE_BLOCKS.board = { ...ROUND_TYPE_BLOCKS.testRound!, SpectatorView: BoardSpectatorView }
  })

  afterEach(() => {
    delete ROUND_TYPE_BLOCKS.board
  })

  it.each([
    ['testRound', { firstBuzzer: null }, 'Wer buzzert zuerst?'],
    ['board', { answers: 8 }, 'Brett mit 8 Antworten'],
  ])(
    'shows the content of a %s round in the round view between the podiums, apart from figures and points',
    (roundType, content, shown) => {
      render(<SpectatorPage room={roundOf(roundType, content)} serverClockOffset={0} />)

      const roundView = screen.getByTestId('round-view')
      expect(roundView).toHaveTextContent(shown)
      for (const team of ['Team Rot', 'Team Blau']) {
        const podium = screen.getByRole('region', { name: team })
        expect(podium).not.toHaveTextContent(shown)
        expect(roundView.contains(podium)).toBe(false)
      }
      expect(within(roundView).queryByRole('img')).toBeNull()
      expect(within(roundView).queryByRole('group')).toBeNull()
    },
  )
})

const ROUND_TYPES: RoomView['roundTypes'] = [
  {
    botsCanPlay: false,
    thinkingBotsCanPlay: false,
    id: 'testRound',
    name: 'Testrunde',
    defaultSettings: {},
    settingsChoices: null,
    offered: true,
    notOfferedReason: null,
    description: 'Eine Runde für die Tests, in der zuerst buzzern Punkte bringt.',
    steps: ['Erst dies.', 'Dann das.', 'Am Ende Punkte.'],
    lineup: 'EVERYONE' as const,
    level: 'BEGINNER' as const,
    minutes: 5,
  },
  {
    botsCanPlay: false,
    thinkingBotsCanPlay: false,
    id: 'surveyBoard',
    name: 'Umfragebrett',
    defaultSettings: {},
    settingsChoices: null,
    offered: true,
    notOfferedReason: null,
    description: 'Eine Runde für die Tests, in der zuerst buzzern Punkte bringt.',
    steps: ['Erst dies.', 'Dann das.', 'Am Ende Punkte.'],
    lineup: 'EVERYONE' as const,
    level: 'BEGINNER' as const,
    minutes: 5,
  },
  {
    botsCanPlay: false,
    thinkingBotsCanPlay: false,
    id: 'posterRound',
    name: 'Filmplakate',
    defaultSettings: {},
    settingsChoices: null,
    offered: true,
    notOfferedReason: null,
    description: 'Eine Runde für die Tests, in der zuerst buzzern Punkte bringt.',
    steps: ['Erst dies.', 'Dann das.', 'Am Ende Punkte.'],
    lineup: 'EVERYONE' as const,
    level: 'BEGINNER' as const,
    minutes: 5,
  },
]

function secondOfFiveRounds(roundType: string): RoomView {
  const room = roundOf(roundType, {})
  const match = room.match!
  return {
    ...room,
    code: 'H9X4K',
    roundTypes: ROUND_TYPES,
    match: { ...match, round: { ...match.round!, number: 2, count: 5 } },
  }
}

describe('the wall of the studio on the television', () => {
  const real = { ...ROUND_TYPE_BLOCKS }

  beforeEach(() => {
    for (const roundType of ['surveyBoard', 'posterRound']) {
      ROUND_TYPE_BLOCKS[roundType] = {
        ...ROUND_TYPE_BLOCKS[roundType]!,
        SpectatorView: () => <p>Mitte</p>,
      }
    }
  })

  afterEach(() => {
    Object.assign(ROUND_TYPE_BLOCKS, real)
  })

  it.each([
    ['surveyBoard', 'Umfragebrett'],
    ['posterRound', 'Filmplakate'],
    ['testRound', 'Testrunde'],
  ])(
    'shows at its top during the second of five rounds, a round of %s, the round and %s, and leaves the logo and the room code beside it',
    (roundType, name) => {
      render(<SpectatorPage room={secondOfFiveRounds(roundType)} serverClockOffset={0} />)

      const head = within(screen.getByTestId('round-head'))
      expect(head.getByText('Runde 2 von 5')).toBeInTheDocument()
      expect(head.getByText(name)).toBeInTheDocument()
      const bar = screen.getByTestId('broadcast-bar')
      expect(within(bar).getByRole('img', { name: 'FriendsDuel' })).toBeInTheDocument()
      expect(within(bar).getByRole('region', { name: 'Raum-Code' })).toHaveTextContent('H9X4K')
      expect(bar).not.toHaveTextContent(name)
    },
  )

  it('shows only the round when the room does not know the type of the round', () => {
    const known = secondOfFiveRounds('testRound')
    render(<SpectatorPage room={{ ...known, roundTypes: [] }} serverClockOffset={0} />)

    expect(screen.getByTestId('round-head')).toHaveTextContent(/^Runde 2 von 5$/)
  })

  it.each(['ROUND_BREAK', 'RESULT'] as const)(
    'gives way in the phase %s to the logo and the room code, without a round type',
    (phase) => {
      render(
        <SpectatorStage room={{ ...secondOfFiveRounds('surveyBoard'), phase }}>
          <p>Mitte</p>
        </SpectatorStage>,
      )

      const bar = screen.getByTestId('broadcast-bar')
      expect(within(bar).getByRole('img', { name: 'FriendsDuel' })).toBeInTheDocument()
      expect(within(bar).getByRole('region', { name: 'Raum-Code' })).toHaveTextContent('H9X4K')
      expect(bar).not.toHaveTextContent('Umfragebrett')
    },
  )
})

describe('the camera of the studio', () => {
  function onAScreen(matches: boolean) {
    vi.stubGlobal('matchMedia', () => ({
      matches,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }))
  }

  beforeEach(() => {
    ROUND_TYPE_BLOCKS.board = {
      ...ROUND_TYPE_BLOCKS.testRound!,
      SpectatorView: BoardSpectatorView,
      camera: 'wide',
    }
  })

  afterEach(() => {
    delete ROUND_TYPE_BLOCKS.board
    vi.unstubAllGlobals()
  })

  it('stands far away for a game that asks for it, with the points on the desks and the host between them', () => {
    onAScreen(true)
    render(<SpectatorPage room={roundOf('board', { answers: 8 })} serverClockOffset={0} />)

    expect(screen.getByTestId('studio-round')).toHaveAttribute('data-camera', 'wide')
    const red = within(screen.getByRole('region', { name: 'Team Rot' }))
    expect(red.getByRole('group', { name: 'Rot 10' })).toBeInTheDocument()
    expect(screen.queryByTestId('score-sign')).toBeNull()
    expect(screen.getByTestId('studio-host')).toBeInTheDocument()
  })

  it('stands close for every other game, with the points on signs above the teams', () => {
    onAScreen(true)
    render(
      <SpectatorPage room={roundOf('testRound', { firstBuzzer: null })} serverClockOffset={0} />,
    )

    expect(screen.getByTestId('studio-round')).toHaveAttribute('data-camera', 'close')
    expect(screen.getByRole('group', { name: 'Rot 10' })).toBe(
      screen.getAllByTestId('score-sign')[0],
    )
    expect(screen.queryByTestId('studio-host')).toBeNull()
  })

  it('stands close on a screen too small for the desks below the wall', () => {
    onAScreen(false)
    render(<SpectatorPage room={roundOf('board', { answers: 8 })} serverClockOffset={0} />)

    expect(screen.getByTestId('studio-round')).toHaveAttribute('data-camera', 'close')
  })
})
