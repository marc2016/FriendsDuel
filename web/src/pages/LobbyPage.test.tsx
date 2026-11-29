import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import type { RoomView } from '@/generated/messages'
import { LobbyPage } from './LobbyPage'

const room: RoomView = {
  type: 'roomView',
  code: 'K7PQM',
  phase: 'LOBBY',
  teams: [
    {
      id: 'RED',
      name: 'Rot',
      players: [
        { nickname: 'Anna', admin: true, self: false, connected: true },
        { nickname: 'Cleo', admin: false, self: false, connected: false },
      ],
    },
    {
      id: 'BLUE',
      name: 'Blau',
      players: [{ nickname: 'Ben', admin: false, self: true, connected: true }],
    },
  ],
}

const roomSeenByItsAdmin: RoomView = {
  ...room,
  teams: [
    {
      id: 'RED',
      name: 'Rot',
      players: [
        { nickname: 'Anna', admin: true, self: true, connected: true },
        { nickname: 'Cleo', admin: false, self: false, connected: false },
      ],
    },
    {
      id: 'BLUE',
      name: 'Blau',
      players: [{ nickname: 'Ben', admin: false, self: false, connected: true }],
    },
  ],
}

describe('LobbyPage', () => {
  it('shows the room code and the invitation link that contains it', () => {
    renderLobby()

    expect(describedAs('Raum-Code')).toHaveTextContent('K7PQM')
    expect(describedAs('Einladungslink')).toHaveTextContent(`${window.location.origin}/r/K7PQM`)
  })

  it('shows both teams with their name and their players', () => {
    renderLobby()

    const red = screen.getByRole('region', { name: 'Team Rot' })
    expect(playersIn(red)).toEqual(['Anna', 'Cleo'])
    const blue = screen.getByRole('region', { name: 'Team Blau' })
    expect(playersIn(blue)).toEqual(['Ben'])
  })

  it('marks the viewer and the room admin among the players', () => {
    renderLobby()

    expect(seatOf('Anna')).toHaveTextContent('Raum-Admin')
    expect(seatOf('Anna')).not.toHaveTextContent('Du')
    expect(seatOf('Ben')).toHaveTextContent('Du')
    expect(seatOf('Ben')).not.toHaveTextContent('Raum-Admin')
  })

  it('marks players who lost their connection as absent', () => {
    renderLobby()

    expect(seatOf('Cleo')).toHaveTextContent('Abwesend')
    expect(seatOf('Anna')).not.toHaveTextContent('Abwesend')
    expect(seatOf('Ben')).not.toHaveTextContent('Abwesend')
  })

  it('lets the viewer change to the other team', async () => {
    const user = userEvent.setup()
    const onChangeTeam = vi.fn()
    renderLobby({ onChangeTeam })

    await user.click(screen.getByRole('button', { name: 'Zu Rot wechseln' }))

    expect(onChangeTeam).toHaveBeenCalledExactlyOnceWith('RED')
    expect(screen.queryByRole('button', { name: 'Zu Blau wechseln' })).not.toBeInTheDocument()
  })

  it('lets the viewer leave the room', async () => {
    const user = userEvent.setup()
    const onLeave = vi.fn()
    renderLobby({ onLeave })

    await user.click(screen.getByRole('button', { name: 'Raum verlassen' }))

    expect(onLeave).toHaveBeenCalledOnce()
  })

  it('lets the room admin remove another player', async () => {
    const user = userEvent.setup()
    const onRemovePlayer = vi.fn()
    renderLobby({ room: roomSeenByItsAdmin, onRemovePlayer })

    await user.click(within(seatOf('Ben')!).getByRole('button', { name: 'Ben entfernen' }))

    expect(onRemovePlayer).toHaveBeenCalledExactlyOnceWith('Ben')
  })

  it('offers the room admin no actions on their own seat, where changing team is enough', () => {
    renderLobby({ room: roomSeenByItsAdmin })

    expect(within(seatOf('Anna')!).queryByRole('button')).toBeNull()
  })

  it('lets the room admin move a player to the other team', async () => {
    const user = userEvent.setup()
    const onMovePlayer = vi.fn()
    renderLobby({ room: roomSeenByItsAdmin, onMovePlayer })

    await user.click(
      within(seatOf('Ben')!).getByRole('button', { name: 'Ben nach Rot verschieben' }),
    )

    expect(onMovePlayer).toHaveBeenCalledExactlyOnceWith('Ben', 'RED')
  })

  it('offers an ordinary player neither removing nor moving other players', () => {
    renderLobby()

    expect(screen.queryByRole('button', { name: /entfernen|verschieben/ })).toBeNull()
  })

  it('shows why the server rejected a lobby action', () => {
    renderLobby({ problem: 'Das darf nur der Raum-Admin.' })

    expect(screen.getByRole('alert')).toHaveTextContent('Das darf nur der Raum-Admin.')
  })
})

function renderLobby(props: Partial<ComponentProps<typeof LobbyPage>> = {}) {
  render(
    <LobbyPage
      room={room}
      onChangeTeam={vi.fn()}
      onLeave={vi.fn()}
      onRemovePlayer={vi.fn()}
      onMovePlayer={vi.fn()}
      {...props}
    />,
  )
}

function describedAs(term: string) {
  return screen.getByText(term, { selector: 'dt' }).nextElementSibling
}

function seatOf(nickname: string) {
  return screen.getByText(nickname).closest('li')
}

function playersIn(team: HTMLElement) {
  return within(team)
    .getAllByTestId('nickname')
    .map((nickname) => nickname.textContent)
}
