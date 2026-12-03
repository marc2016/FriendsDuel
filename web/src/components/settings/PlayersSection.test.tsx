import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import type { RoomView } from '@/generated/messages'
import { PlayersSection } from './PlayersSection'

const lobbySeenByItsAdmin: RoomView = {
  type: 'roomView',
  code: 'K7QM',
  phase: 'LOBBY',
  serverTime: 0,
  match: null,
  roundTypes: [],
  playlist: [],
  teams: [
    {
      id: 'RED',
      name: 'Rot',
      players: [
        { nickname: 'Anna', admin: true, self: true, connected: true },
        { nickname: 'Cleo', admin: false, self: false, connected: true },
      ],
    },
    {
      id: 'BLUE',
      name: 'Blau',
      players: [{ nickname: 'Ben', admin: false, self: false, connected: true }],
    },
  ],
}

describe('PlayersSection', () => {
  it('moves another player to the other team', async () => {
    const user = userEvent.setup()
    const onMovePlayer = vi.fn()
    renderSection({ onMovePlayer })

    await user.click(screen.getByRole('button', { name: 'Ben nach Rot verschieben' }))

    expect(onMovePlayer).toHaveBeenCalledExactlyOnceWith('Ben', 'RED')
  })

  it('removes another player from the room', async () => {
    const user = userEvent.setup()
    const onRemovePlayer = vi.fn()
    renderSection({ onRemovePlayer })

    await user.click(screen.getByRole('button', { name: 'Ben entfernen' }))

    expect(onRemovePlayer).toHaveBeenCalledExactlyOnceWith('Ben')
  })

  it('shows the other players by team but not the room admin themselves', () => {
    renderSection()

    expect(screen.getByRole('region', { name: 'Spieler Rot' })).toHaveTextContent('Cleo')
    expect(screen.getByRole('region', { name: 'Spieler Rot' })).not.toHaveTextContent('Anna')
    expect(screen.getByRole('region', { name: 'Spieler Blau' })).toHaveTextContent('Ben')
    expect(screen.queryByRole('button', { name: /^Anna/ })).toBeNull()
  })

  it('offers no moving during a round and says why, but still removing', () => {
    renderSection({}, { ...lobbySeenByItsAdmin, phase: 'ROUND' })

    expect(screen.getByRole('button', { name: 'Ben nach Rot verschieben' })).toBeDisabled()
    expect(
      screen.getByText('Spieler lassen sich erst nach der Runde verschieben.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Ben entfernen' })).toBeEnabled()
  })

  it('moves players again in the round break and at the result', () => {
    for (const phase of ['ROUND_BREAK', 'RESULT'] as const) {
      const { unmount } = render(
        <PlayersSection
          room={{ ...lobbySeenByItsAdmin, phase }}
          controls={{ onMovePlayer: vi.fn(), onRemovePlayer: vi.fn() }}
        />,
      )

      expect(screen.getByRole('button', { name: 'Ben nach Rot verschieben' })).toBeEnabled()
      expect(screen.queryByText(/erst nach der Runde/)).toBeNull()
      unmount()
    }
  })
})

function renderSection(
  controls: Partial<ComponentProps<typeof PlayersSection>['controls']> = {},
  room: RoomView = lobbySeenByItsAdmin,
) {
  render(
    <PlayersSection
      room={room}
      controls={{ onMovePlayer: vi.fn(), onRemovePlayer: vi.fn(), ...controls }}
    />,
  )
}
