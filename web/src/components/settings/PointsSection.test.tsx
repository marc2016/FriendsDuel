import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { RoomView } from '@/generated/messages'
import { PointsSection } from './PointsSection'

const lobby: RoomView = {
  type: 'roomView',
  code: 'K7QM',
  phase: 'LOBBY',
  serverTime: 0,
  maxPlayers: 12,
  match: null,
  roundTypes: [],
  playlist: [],
  teams: [
    {
      id: 'RED',
      name: 'Rot',
      players: [{ nickname: 'Anna', admin: true, self: true, connected: true }],
    },
    {
      id: 'BLUE',
      name: 'Blau',
      players: [{ nickname: 'Ben', admin: false, self: false, connected: true }],
    },
  ],
}

const roundRunning: RoomView = {
  ...lobby,
  phase: 'ROUND',
  match: {
    scores: [
      { team: 'RED', name: 'Rot', points: 120 },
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
      everyoneAtTurn: false,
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

describe('PointsSection', () => {
  it('says in the lobby that there are points only once the evening runs', () => {
    render(<PointsSection room={lobby} controls={{ onSetScore: vi.fn() }} />)

    expect(screen.getByText('Punkte gibt es erst mit dem Abend.')).toBeInTheDocument()
    expect(screen.queryByRole('spinbutton')).toBeNull()
  })

  it('lets the room admin set the score of a team during the evening', async () => {
    const user = userEvent.setup()
    const onSetScore = vi.fn()
    render(<PointsSection room={roundRunning} controls={{ onSetScore }} />)

    const scoreOfRed = screen.getByLabelText('Punktestand Rot')
    expect(scoreOfRed).toHaveValue(120)
    await user.clear(scoreOfRed)
    await user.type(scoreOfRed, '100')
    await user.click(screen.getByRole('button', { name: 'Punktestand Rot setzen' }))

    expect(onSetScore).toHaveBeenCalledExactlyOnceWith('RED', 100)
  })

  it.each([
    ['a cleared field', ''],
    ['a score above 99 999', '99999999999'],
    ['a score below 0', '-5'],
  ])('does not set %s', async (_, typed) => {
    const user = userEvent.setup()
    const onSetScore = vi.fn()
    render(<PointsSection room={roundRunning} controls={{ onSetScore }} />)

    const scoreOfRed = screen.getByLabelText('Punktestand Rot')
    await user.clear(scoreOfRed)
    if (typed) {
      await user.type(scoreOfRed, typed)
    }
    await user.click(screen.getByRole('button', { name: 'Punktestand Rot setzen' }))

    expect(onSetScore).not.toHaveBeenCalled()
  })

  it('shows the final score at the result but offers no way to set it', () => {
    render(
      <PointsSection
        room={{ ...roundRunning, phase: 'RESULT' }}
        controls={{ onSetScore: vi.fn() }}
      />,
    )

    expect(screen.queryByRole('spinbutton')).toBeNull()
    expect(screen.getByRole('list', { name: 'Punktestand' })).toHaveTextContent(
      /Rot\s*120.*Blau\s*0/,
    )
  })
})
