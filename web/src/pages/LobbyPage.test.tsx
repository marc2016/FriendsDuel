import { render, screen, within } from '@testing-library/react'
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
        { nickname: 'Anna', admin: true, self: false },
        { nickname: 'Cleo', admin: false, self: false },
      ],
    },
    { id: 'BLUE', name: 'Blau', players: [{ nickname: 'Ben', admin: false, self: true }] },
  ],
}

describe('LobbyPage', () => {
  it('shows the room code and the invitation link that contains it', () => {
    render(<LobbyPage room={room} />)

    expect(describedAs('Raum-Code')).toHaveTextContent('K7PQM')
    expect(describedAs('Einladungslink')).toHaveTextContent(`${window.location.origin}/r/K7PQM`)
  })

  it('shows both teams with their name and their players', () => {
    render(<LobbyPage room={room} />)

    const red = screen.getByRole('region', { name: 'Team Rot' })
    expect(playersIn(red)).toEqual(['Anna', 'Cleo'])
    const blue = screen.getByRole('region', { name: 'Team Blau' })
    expect(playersIn(blue)).toEqual(['Ben'])
  })

  it('marks the viewer and the room admin among the players', () => {
    render(<LobbyPage room={room} />)

    expect(seatOf('Anna')).toHaveTextContent('Raum-Admin')
    expect(seatOf('Anna')).not.toHaveTextContent('Du')
    expect(seatOf('Ben')).toHaveTextContent('Du')
    expect(seatOf('Ben')).not.toHaveTextContent('Raum-Admin')
  })
})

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
