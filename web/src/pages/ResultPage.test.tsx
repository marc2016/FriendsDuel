import { render, screen } from '@testing-library/react'
import type { MatchView, RoomView } from '@/generated/messages'
import { ResultPage } from './ResultPage'

const finalMatch: MatchView = {
  scores: [
    { team: 'RED', name: 'Rot', points: 30 },
    { team: 'BLUE', name: 'Blau', points: 0 },
  ],
  round: {
    number: 1,
    count: 1,
    multiplier: 1,
    roundType: 'testRound',
    timeLimitStart: null,
    deadline: null,
    atTurn: [],
    allowedActions: [],
    content: { firstBuzzer: 'Anna' },
  },
  winner: 'RED',
}

const roomWithResult: RoomView = {
  type: 'roomView',
  code: 'K7PQM',
  phase: 'RESULT',
  serverTime: 0,
  playlist: [{ roundType: 'testRound', settings: { points: 30 }, multiplier: 1 }],
  roundTypes: [{ id: 'testRound', name: 'Testrunde', defaultSettings: { points: 10 } }],
  teams: [
    {
      id: 'RED',
      name: 'Rot',
      players: [{ nickname: 'Anna', admin: true, self: false, connected: true }],
    },
    {
      id: 'BLUE',
      name: 'Blau',
      players: [{ nickname: 'Ben', admin: false, self: true, connected: true }],
    },
  ],
  match: finalMatch,
}

describe('ResultPage', () => {
  it('shows the final score and the team with more points as winner', () => {
    render(<ResultPage room={roomWithResult} />)

    expect(screen.getByRole('heading', { name: 'Rot gewinnt' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Punktestand' })).toHaveTextContent(
      /Rot\s*30.*Blau\s*0/,
    )
  })

  it('shows the final score and a draw when both teams have the same points', () => {
    const draw: MatchView = {
      ...finalMatch,
      scores: [
        { team: 'RED', name: 'Rot', points: 20 },
        { team: 'BLUE', name: 'Blau', points: 20 },
      ],
      winner: null,
    }

    render(<ResultPage room={{ ...roomWithResult, match: draw }} />)

    expect(screen.getByRole('heading', { name: 'Unentschieden' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Punktestand' })).toHaveTextContent(
      /Rot\s*20.*Blau\s*20/,
    )
  })

  it('still shows how the last round ended', () => {
    render(<ResultPage room={roomWithResult} />)

    expect(screen.getByRole('region', { name: 'Letzte Runde' })).toHaveTextContent(
      'Anna war zuerst',
    )
  })
})
