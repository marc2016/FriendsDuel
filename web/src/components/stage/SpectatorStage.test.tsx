import { render, screen, within } from '@testing-library/react'
import type { RoomView } from '@/generated/messages'
import { LookOfTheScreen } from '@/looks/LookOfTheScreen'
import type { LookId } from '@/looks/looks'
import { SpectatorPage } from '@/pages/SpectatorPage'
import { ROUND_TYPE_BLOCKS, type RoundContent, type SpectatorViewProps } from '@/rounds/roundTypes'
import { ANY_AVATAR } from '@/test/rooms'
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
    look: 'pixel',
    order: 'FIXED' as const,
    preview: 'SHOWN' as const,
    advance: 'AUTOMATIC' as const,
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

function renderStageIn(look: LookId, room: RoomView) {
  render(
    <LookOfTheScreen look={look}>
      <SpectatorStage room={room}>
        <p>Mitte</p>
      </SpectatorStage>
    </LookOfTheScreen>,
  )
}

describe('the head bar of the television', () => {
  it.each([
    ['surveyBoard', 'Umfragebrett'],
    ['posterRound', 'Filmplakate'],
    ['testRound', 'Testrunde'],
  ])(
    'shows in its middle during the second of five rounds, a round of %s, the round and below it %s, and the room code on its right',
    (roundType, name) => {
      renderStageIn('pixel', secondOfFiveRounds(roundType))

      const bar = screen.getByTestId('broadcast-bar')
      const round = within(bar).getByText('Runde 2 von 5')
      expect(round.compareDocumentPosition(within(bar).getByText(name))).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      )
      const code = within(bar).getByRole('region', { name: 'Raum-Code' })
      expect(code).toHaveTextContent('H9X4K')
      expect(bar.lastElementChild).toBe(code)
    },
  )

  it.each(['ROUND_BREAK', 'RESULT'] as const)(
    'shows in the phase %s the logo and the room code, but no round type',
    (phase) => {
      renderStageIn('pixel', { ...secondOfFiveRounds('surveyBoard'), phase })

      const bar = screen.getByTestId('broadcast-bar')
      expect(within(bar).getByRole('img', { name: 'FriendsDuel' })).toBeInTheDocument()
      expect(within(bar).getByRole('region', { name: 'Raum-Code' })).toHaveTextContent('H9X4K')
      expect(bar).not.toHaveTextContent('Umfragebrett')
    },
  )

  it('shows only the round when the room does not know the type of the round', () => {
    renderStageIn('pixel', secondOfFiveRounds('quizNight'))

    const round = within(screen.getByTestId('broadcast-bar')).getByText('Runde 2 von 5')
    expect(round.closest('div')).toHaveTextContent(/^Runde 2 von 5$/)
  })
})
