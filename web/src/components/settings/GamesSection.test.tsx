import { render, screen } from '@testing-library/react'
import type { RoomView } from '@/generated/messages'
import { GamesSection } from './GamesSection'

const roundBreak: RoomView = {
  type: 'roomView',
  code: 'K7QM',
  phase: 'ROUND_BREAK',
  serverTime: 0,
  match: null,
  roundTypes: [{ id: 'testRound', name: 'Testrunde', defaultSettings: { points: 10 } }],
  playlist: [
    { roundType: 'testRound', settings: { points: 30 }, multiplier: 2 },
    { roundType: 'testRound', settings: { points: 10 }, multiplier: 1 },
  ],
  teams: [
    {
      id: 'RED',
      name: 'Rot',
      players: [{ nickname: 'Anna', admin: true, self: true, connected: true }],
    },
    { id: 'BLUE', name: 'Blau', players: [] },
  ],
}

describe('GamesSection', () => {
  it('only shows the settings of every round once the evening has started and says that they are fixed', () => {
    render(<GamesSection room={roundBreak} />)

    const rounds = screen.getAllByRole('listitem')
    expect(rounds[0]).toHaveTextContent(/Runde 1 · Testrunde.*30 Punkte/)
    expect(rounds[1]).toHaveTextContent(/Runde 2 · Testrunde.*10 Punkte/)
    expect(
      screen.getByText('Die Einstellungen der Runden stehen während des Abends fest.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button')).toBeNull()
  })
})
