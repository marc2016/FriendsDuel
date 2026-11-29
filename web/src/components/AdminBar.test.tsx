import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import type { MatchView, RoomView } from '@/generated/messages'
import { ignoredInterventions } from '@/test/rooms'
import { AdminBar } from './AdminBar'

const roomInRound: RoomView = {
  type: 'roomView',
  code: 'K7PQM',
  phase: 'ROUND',
  serverTime: 1_000_000,
  playlist: [{ roundType: 'testRound', settings: { points: 10 }, multiplier: 1 }],
  roundTypes: [{ id: 'testRound', name: 'Testrunde', defaultSettings: { points: 10 } }],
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
      timeLimitStart: 995_000,
      deadline: 1_015_000,
      atTurn: ['Anna', 'Ben'],
      everyoneAtTurn: true,
      allowedActions: ['BUZZ'],
      content: { firstBuzzer: null },
    },
    winner: null,
    upcoming: null,
    ready: [],
    pause: null,
    roundSkipped: false,
  },
}

describe('AdminBar', () => {
  it('lets the room admin pause the evening', async () => {
    const user = userEvent.setup()
    const onPause = vi.fn()
    renderAdminBar({ onPause })

    await user.click(screen.getByRole('button', { name: 'Anhalten' }))

    expect(onPause).toHaveBeenCalledOnce()
  })

  it('lets the room admin resume a paused evening instead of pausing it again', async () => {
    const user = userEvent.setup()
    const onResume = vi.fn()
    renderAdminBar(
      { onResume },
      withMatch({ pause: { since: 1_000_000, missingTeams: [], forMissingTeam: false } }),
    )

    await user.click(screen.getByRole('button', { name: 'Fortsetzen' }))

    expect(onResume).toHaveBeenCalledOnce()
    expect(screen.queryByRole('button', { name: 'Anhalten' })).toBeNull()
  })

  it('lets the room admin skip the running round', async () => {
    const user = userEvent.setup()
    const onSkipRound = vi.fn()
    renderAdminBar({ onSkipRound })

    await user.click(screen.getByRole('button', { name: 'Runde überspringen' }))

    expect(onSkipRound).toHaveBeenCalledOnce()
  })

  it('offers no round to skip in the round break', () => {
    renderAdminBar({}, { ...roomInRound, phase: 'ROUND_BREAK' })

    expect(screen.queryByRole('button', { name: 'Runde überspringen' })).toBeNull()
  })

  it('lets the room admin set the score of a team', async () => {
    const user = userEvent.setup()
    const onSetScore = vi.fn()
    renderAdminBar({ onSetScore })

    const scoreOfRed = screen.getByLabelText('Punktestand Rot')
    expect(scoreOfRed).toHaveValue(120)
    await user.clear(scoreOfRed)
    await user.type(scoreOfRed, '100')
    await user.click(screen.getByRole('button', { name: 'Punktestand Rot setzen' }))

    expect(onSetScore).toHaveBeenCalledExactlyOnceWith('RED', 100)
  })

  it('does not set a score whose field was cleared', async () => {
    const user = userEvent.setup()
    const onSetScore = vi.fn()
    renderAdminBar({ onSetScore })

    await user.clear(screen.getByLabelText('Punktestand Rot'))
    await user.click(screen.getByRole('button', { name: 'Punktestand Rot setzen' }))

    expect(onSetScore).not.toHaveBeenCalled()
  })

  it('does not set a score above 99 999', async () => {
    const user = userEvent.setup()
    const onSetScore = vi.fn()
    renderAdminBar({ onSetScore })

    const scoreOfRed = screen.getByLabelText('Punktestand Rot')
    await user.clear(scoreOfRed)
    await user.type(scoreOfRed, '99999999999')
    await user.click(screen.getByRole('button', { name: 'Punktestand Rot setzen' }))

    expect(onSetScore).not.toHaveBeenCalled()
  })

  it('does not set a score below 0', async () => {
    const user = userEvent.setup()
    const onSetScore = vi.fn()
    renderAdminBar({ onSetScore })

    const scoreOfRed = screen.getByLabelText('Punktestand Rot')
    await user.clear(scoreOfRed)
    await user.type(scoreOfRed, '-5')
    await user.click(screen.getByRole('button', { name: 'Punktestand Rot setzen' }))

    expect(onSetScore).not.toHaveBeenCalled()
  })

  it('lets the room admin remove another player but not themselves', async () => {
    const user = userEvent.setup()
    const onRemovePlayer = vi.fn()
    renderAdminBar({ onRemovePlayer })

    await user.click(screen.getByRole('button', { name: 'Ben entfernen' }))

    expect(onRemovePlayer).toHaveBeenCalledExactlyOnceWith('Ben')
    expect(screen.queryByRole('button', { name: 'Anna entfernen' })).toBeNull()
  })

  it('lets the room admin move a player to the other team in the round break', async () => {
    const user = userEvent.setup()
    const onMovePlayer = vi.fn()
    renderAdminBar({ onMovePlayer }, { ...roomInRound, phase: 'ROUND_BREAK' })

    await user.click(screen.getByRole('button', { name: 'Ben nach Rot verschieben' }))

    expect(onMovePlayer).toHaveBeenCalledExactlyOnceWith('Ben', 'RED')
  })

  it('offers no moving during a round and says that it is possible after the round', () => {
    renderAdminBar()

    expect(screen.queryByRole('button', { name: 'Ben nach Rot verschieben' })).toBeNull()
    expect(
      screen.getByText('Spieler lassen sich erst nach der Runde verschieben.'),
    ).toBeInTheDocument()
  })

  it('shows why the server rejected an intervention', () => {
    renderAdminBar({}, roomInRound, 'Der Punktestand muss zwischen 0 und 99 999 liegen.')

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Der Punktestand muss zwischen 0 und 99 999 liegen.',
    )
  })
})

function withMatch(changes: Partial<MatchView>): RoomView {
  return { ...roomInRound, match: { ...roomInRound.match!, ...changes } }
}

function renderAdminBar(
  controls: Partial<ComponentProps<typeof AdminBar>['controls']> = {},
  room: RoomView = roomInRound,
  problem?: string,
) {
  render(
    <AdminBar
      room={room}
      problem={problem}
      controls={{ ...ignoredInterventions(), ...controls }}
    />,
  )
}
