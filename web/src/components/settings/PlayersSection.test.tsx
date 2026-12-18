import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import type { RoomView } from '@/generated/messages'
import { ANY_AVATAR } from '@/test/rooms'
import { PlayersSection } from './PlayersSection'

const lobbySeenByItsAdmin: RoomView = {
  type: 'roomView',
  code: 'K7QM',
  phase: 'LOBBY',
  serverTime: 0,
  maxPlayers: 12,
  look: 'pixel',
  order: 'FIXED' as const,
  preview: 'SHOWN' as const,
  match: null,
  roundTypes: [],
  playlist: [],
  teams: [
    {
      id: 'RED',
      name: 'Rot',
      players: [
        { nickname: 'Anna', admin: true, self: true, connected: true, avatar: ANY_AVATAR },
        { nickname: 'Cleo', admin: false, self: false, connected: true, avatar: ANY_AVATAR },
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
          controls={{ onMovePlayer: vi.fn(), onRemovePlayer: vi.fn(), onHandOverAdmin: vi.fn() }}
        />,
      )

      expect(screen.getByRole('button', { name: 'Ben nach Rot verschieben' })).toBeEnabled()
      expect(screen.queryByText(/erst nach der Runde/)).toBeNull()
      unmount()
    }
  })

  it('hands the role room admin to another player', async () => {
    const user = userEvent.setup()
    const onHandOverAdmin = vi.fn()
    renderSection({ onHandOverAdmin })

    await user.click(screen.getByRole('button', { name: 'Ben zum Raum-Admin machen' }))

    expect(onHandOverAdmin).toHaveBeenCalledExactlyOnceWith('Ben')
  })

  it('offers the role room admin only to connected players and says why', () => {
    const benAway = {
      ...lobbySeenByItsAdmin,
      teams: lobbySeenByItsAdmin.teams.map((team) => ({
        ...team,
        players: team.players.map((player) =>
          player.nickname === 'Ben' ? { ...player, connected: false, avatar: ANY_AVATAR } : player,
        ),
      })),
    }
    renderSection({}, benAway)

    expect(screen.getByRole('button', { name: 'Ben zum Raum-Admin machen' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Cleo zum Raum-Admin machen' })).toBeEnabled()
    expect(
      screen.getByText('Die Rolle Raum-Admin kann nur an verbundene Spieler gehen.'),
    ).toBeInTheDocument()
  })
})

function renderSection(
  controls: Partial<ComponentProps<typeof PlayersSection>['controls']> = {},
  room: RoomView = lobbySeenByItsAdmin,
) {
  render(
    <PlayersSection
      room={room}
      controls={{
        onMovePlayer: vi.fn(),
        onRemovePlayer: vi.fn(),
        onHandOverAdmin: vi.fn(),
        ...controls,
      }}
    />,
  )
}
