import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { RoomView } from '@/generated/messages'
import { ADMIN_CHOOSES, NOT_RATED, ANY_AVATAR } from '@/test/rooms'
import { PointsSection } from './PointsSection'

const lobby: RoomView = {
  type: 'roomView',
  code: 'K7QM',
  phase: 'LOBBY',
  serverTime: 0,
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
  match: null,
  roundTypes: [],
  playlist: [],
  teams: [
    {
      id: 'RED',
      name: 'Rot',
      players: [
        {
          bot: null,
          nickname: 'Anna',
          admin: true,
          self: true,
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
      signalAt: null,
      atTurn: [],
      everyoneAtTurn: false,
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

const roundBreakAfterTwoRounds: RoomView = {
  ...roundRunning,
  phase: 'ROUND_BREAK',
  match: {
    ...roundRunning.match!,
    scores: [
      { team: 'RED', name: 'Rot', points: 30 },
      { team: 'BLUE', name: 'Blau', points: 80 },
    ],
    round: { ...roundRunning.match!.round!, number: 2, count: 3, multiplier: 2 },
    rounds: [
      {
        number: 1,
        multiplier: 1,
        skipped: false,
        points: [
          { team: 'RED', name: 'Rot', points: 30 },
          { team: 'BLUE', name: 'Blau', points: 0 },
        ],
      },
      {
        number: 2,
        multiplier: 2,
        skipped: false,
        points: [
          { team: 'RED', name: 'Rot', points: 0 },
          { team: 'BLUE', name: 'Blau', points: 80 },
        ],
      },
    ],
  },
}

function rowsOfTheOverview() {
  return within(screen.getByRole('table', { name: 'Punkte je Runde' })).getAllByRole('row')
}

describe('PointsSection', () => {
  it('shows the points of each team per round with the multiplier and the score', () => {
    render(<PointsSection room={roundBreakAfterTwoRounds} controls={{ onCorrectScore: vi.fn() }} />)

    const rows = rowsOfTheOverview()
    expect(rows).toHaveLength(4)
    expect(rows[0]).toHaveTextContent(/Runde\s*Rot\s*Blau/)
    expect(rows[1]).toHaveTextContent(/^Runde 1\s*30\s*0$/)
    expect(rows[2]).toHaveTextContent(/^Runde 2\s*Zählt ×2\s*0\s*80$/)
    expect(rows[3]).toHaveTextContent(/^Stand\s*30\s*80$/)
  })

  it('shows a skipped round as skipped and the running round as running, both without points', () => {
    const secondRoundAfterASkippedOne: RoomView = {
      ...roundRunning,
      match: {
        ...roundRunning.match!,
        round: { ...roundRunning.match!.round!, number: 2, count: 2 },
        rounds: [{ number: 1, multiplier: 1, skipped: true, points: [] }],
      },
    }
    render(
      <PointsSection room={secondRoundAfterASkippedOne} controls={{ onCorrectScore: vi.fn() }} />,
    )

    const rows = rowsOfTheOverview()
    expect(rows).toHaveLength(4)
    expect(rows[1]).toHaveTextContent(/^Runde 1\s*übersprungen$/)
    expect(rows[2]).toHaveTextContent(/^Runde 2\s*läuft$/)
  })

  it('shows every correction with team, amount and the round in which it happened', () => {
    const correctedInTheFirstRound: RoomView = {
      ...roundRunning,
      match: {
        ...roundRunning.match!,
        scores: [
          { team: 'RED', name: 'Rot', points: 140 },
          { team: 'BLUE', name: 'Blau', points: 0 },
        ],
        corrections: [{ roundNumber: 1, team: 'RED', amount: 20 }],
        wheel: [],
        lead: null,
      },
    }
    render(<PointsSection room={correctedInTheFirstRound} controls={{ onCorrectScore: vi.fn() }} />)

    expect(screen.getByRole('list', { name: 'Korrekturen' })).toHaveTextContent(
      /^Runde 1: Rot \+20$/,
    )
    expect(rowsOfTheOverview().at(-1)).toHaveTextContent(/^Stand\s*140\s*0$/)
  })

  it('says in the lobby that there are points only once the evening runs', () => {
    render(<PointsSection room={lobby} controls={{ onCorrectScore: vi.fn() }} />)

    expect(screen.getByText('Punkte gibt es erst mit dem Abend.')).toBeInTheDocument()
    expect(screen.queryByRole('spinbutton')).toBeNull()
  })

  it.each([
    ['adds points to', 'Rot', '20', 'RED', 20],
    ['takes points from', 'Blau', '-20', 'BLUE', -20],
  ])(
    'lets the room admin correct the score during the evening: %s a team',
    async (_, teamName, typed, team, amount) => {
      const user = userEvent.setup()
      const onCorrectScore = vi.fn()
      render(<PointsSection room={roundRunning} controls={{ onCorrectScore }} />)

      await user.selectOptions(screen.getByLabelText('Team'), teamName)
      await user.type(screen.getByLabelText('Punkte dazu (+) oder ab (−)'), typed)
      await user.click(screen.getByRole('button', { name: 'Korrigieren' }))

      expect(onCorrectScore).toHaveBeenCalledExactlyOnceWith(team, amount)
    },
  )

  it('empties the amount once the correction is sent, so that a second tap does not repeat it', async () => {
    const user = userEvent.setup()
    const onCorrectScore = vi.fn()
    render(<PointsSection room={roundRunning} controls={{ onCorrectScore }} />)
    const amount = screen.getByLabelText('Punkte dazu (+) oder ab (−)')

    await user.type(amount, '20')
    await user.click(screen.getByRole('button', { name: 'Korrigieren' }))

    expect(amount).toHaveValue(null)
    expect(screen.getByRole('button', { name: 'Korrigieren' })).toBeDisabled()
    expect(onCorrectScore).toHaveBeenCalledOnce()
  })

  it('does not send a correction by 0', async () => {
    const user = userEvent.setup()
    const onCorrectScore = vi.fn()
    render(<PointsSection room={roundRunning} controls={{ onCorrectScore }} />)

    await user.type(screen.getByLabelText('Punkte dazu (+) oder ab (−)'), '0')
    await user.click(screen.getByRole('button', { name: 'Korrigieren' }))

    expect(onCorrectScore).not.toHaveBeenCalled()
  })

  it('shows the overview of every round at the result but offers no correction', () => {
    render(
      <PointsSection
        room={{ ...roundBreakAfterTwoRounds, phase: 'RESULT' }}
        controls={{ onCorrectScore: vi.fn() }}
      />,
    )

    const rows = rowsOfTheOverview()
    expect(rows[1]).toHaveTextContent(/^Runde 1\s*30\s*0$/)
    expect(rows[2]).toHaveTextContent(/^Runde 2\s*Zählt ×2\s*0\s*80$/)
    expect(rows[3]).toHaveTextContent(/^Stand\s*30\s*80$/)
    expect(screen.queryByRole('form', { name: 'Punkte korrigieren' })).toBeNull()
  })
})
