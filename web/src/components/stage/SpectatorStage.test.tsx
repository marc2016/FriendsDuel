import { render, screen, within } from '@testing-library/react'
import type { RoomView } from '@/generated/messages'
import { SpectatorPage } from '@/pages/SpectatorPage'
import { ROUND_TYPE_BLOCKS, type RoundContent, type SpectatorViewProps } from '@/rounds/roundTypes'
import { ANY_AVATAR } from '@/test/rooms'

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
    look: 'primetime',
    playlist: [],
    roundTypes: [],
    teams: [
      {
        id: 'RED',
        name: 'Rot',
        players: [
          { nickname: 'Anna', admin: true, self: false, connected: true, avatar: ANY_AVATAR },
        ],
      },
      {
        id: 'BLUE',
        name: 'Blau',
        players: [
          { nickname: 'Ben', admin: false, self: false, connected: true, avatar: ANY_AVATAR },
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
        atTurn: [],
        everyoneAtTurn: false,
        allowedActions: [],
        content,
      },
      winner: null,
      upcoming: null,
      ready: [],
      pause: null,
      roundSkipped: false,
      rounds: [],
      corrections: [],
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
