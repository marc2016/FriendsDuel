import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { RoomOfAccountView } from '@/generated/messages'
import { OwnRooms } from './OwnRooms'

const MARC = { username: 'marc_l', nickname: 'Marc', avatar: null }
const LOBBY: RoomOfAccountView = {
  code: 'K7PQM',
  phase: 'LOBBY',
  game: null,
  others: ['Ben', 'Carla'],
  lastActivityAt: 0,
  closable: true,
}

function controls() {
  return { onShowOwnRooms: vi.fn(), onEnterRoom: vi.fn(), onCloseRoom: vi.fn() }
}

describe('OwnRooms', () => {
  it('asks for the rooms and shows their state and players', () => {
    const actions = controls()
    render(
      <OwnRooms
        account={MARC}
        ownRooms={[{ ...LOBBY, code: 'B4XYZ', phase: 'ROUND', game: 'Tabu' }, LOBBY]}
        {...actions}
      />,
    )

    expect(actions.onShowOwnRooms).toHaveBeenCalledOnce()
    const [running, lobby] = screen.getAllByRole('listitem')
    expect(running).toHaveTextContent('B4XYZTabu läuft')
    expect(lobby).toHaveTextContent('K7PQMLobby')
    expect(lobby).toHaveTextContent('Mit Ben, Carla')
  })

  it('enters the chosen room', async () => {
    const actions = controls()
    render(<OwnRooms account={MARC} ownRooms={[LOBBY]} {...actions} />)

    await userEvent.click(screen.getByRole('button', { name: 'In Raum K7PQM reinspringen' }))

    expect(actions.onEnterRoom).toHaveBeenCalledExactlyOnceWith('K7PQM')
  })

  it('closes a room only after the confirmation', async () => {
    const actions = controls()
    render(<OwnRooms account={MARC} ownRooms={[LOBBY]} {...actions} />)
    const close = () => screen.getByRole('button', { name: 'Raum K7PQM schließen' })

    await userEvent.click(close())
    await userEvent.click(screen.getByRole('button', { name: 'Abbrechen' }))
    expect(actions.onCloseRoom).not.toHaveBeenCalled()

    await userEvent.click(close())
    const question = screen.getByRole('alertdialog')
    await userEvent.click(within(question).getByRole('button', { name: 'Ja, schließen' }))
    expect(actions.onCloseRoom).toHaveBeenCalledExactlyOnceWith('K7PQM')
  })

  it('offers no closing to a player who is not the room admin', () => {
    render(<OwnRooms account={MARC} ownRooms={[{ ...LOBBY, closable: false }]} {...controls()} />)

    expect(screen.queryByRole('button', { name: /schließen/ })).not.toBeInTheDocument()
  })

  it('shows nothing without rooms, unless the page wants to say so', () => {
    const { rerender } = render(<OwnRooms account={MARC} ownRooms={[]} {...controls()} />)
    expect(screen.queryByRole('region', { name: 'Meine Räume' })).not.toBeInTheDocument()

    rerender(<OwnRooms account={MARC} ownRooms={[]} {...controls()} shownWithoutRooms />)
    expect(screen.getByText('Du hast gerade keine offenen Räume.')).toBeInTheDocument()
  })
})
