import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { RoomSummaryView } from '@/generated/messages'
import { SiteAdminPage } from './SiteAdminPage'

const EVENING_OF_K7PQM: RoomSummaryView = {
  code: 'K7PQM',
  phase: 'ROUND',
  players: 4,
  connectedPlayers: 3,
  openedAt: new Date(2026, 10, 28, 20, 0).getTime(),
  lastActivityAt: new Date(2026, 10, 28, 21, 5).getTime(),
}

const LOBBY_OF_ZX3RT: RoomSummaryView = {
  code: 'ZX3RT',
  phase: 'LOBBY',
  players: 1,
  connectedPlayers: 1,
  openedAt: new Date(2026, 10, 28, 21, 0).getTime(),
  lastActivityAt: new Date(2026, 10, 28, 21, 0).getTime(),
}

function detailsOf(code: string) {
  const room = screen.getByRole('region', { name: `Raum ${code}` })
  return Object.fromEntries(
    within(room)
      .getAllByRole('term')
      .map((term) => [term.textContent, term.nextElementSibling?.textContent]),
  )
}

describe('SiteAdminPage', () => {
  it('shows every room with its stage, players, connected players, opening and last activity', () => {
    render(
      <SiteAdminPage
        rooms={[EVENING_OF_K7PQM, LOBBY_OF_ZX3RT]}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
      />,
    )

    expect(detailsOf('K7PQM')).toEqual({
      Stand: 'Runde läuft',
      Spieler: '4',
      Verbunden: '3',
      Eröffnet: '28.11.26, 20:00',
      'Letzte Aktivität': '28.11.26, 21:05',
    })
    expect(detailsOf('ZX3RT')).toEqual({
      Stand: 'Lobby',
      Spieler: '1',
      Verbunden: '1',
      Eröffnet: '28.11.26, 21:00',
      'Letzte Aktivität': '28.11.26, 21:00',
    })
  })

  it('closes a room once the site admin confirms the question', async () => {
    const user = userEvent.setup()
    const onCloseRoom = vi.fn()
    render(
      <SiteAdminPage
        rooms={[EVENING_OF_K7PQM, LOBBY_OF_ZX3RT]}
        onSignIn={() => {}}
        onCloseRoom={onCloseRoom}
      />,
    )
    const room = screen.getByRole('region', { name: 'Raum K7PQM' })

    await user.click(within(room).getByRole('button', { name: 'Schließen' }))
    expect(onCloseRoom).not.toHaveBeenCalled()
    expect(within(room).getByRole('alertdialog')).toHaveTextContent(
      'Raum K7PQM wirklich schließen? Alle Spieler und Zuschaueransichten landen auf der Startseite.',
    )
    await user.click(within(room).getByRole('button', { name: 'Ja, schließen' }))

    expect(onCloseRoom).toHaveBeenCalledExactlyOnceWith('K7PQM')
  })

  it('leaves the room as it is when the site admin cancels the question', async () => {
    const user = userEvent.setup()
    const onCloseRoom = vi.fn()
    render(
      <SiteAdminPage rooms={[EVENING_OF_K7PQM]} onSignIn={() => {}} onCloseRoom={onCloseRoom} />,
    )
    const room = screen.getByRole('region', { name: 'Raum K7PQM' })
    await user.click(within(room).getByRole('button', { name: 'Schließen' }))

    await user.click(within(room).getByRole('button', { name: 'Abbrechen' }))

    expect(onCloseRoom).not.toHaveBeenCalled()
    expect(within(room).queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(within(room).getByRole('button', { name: 'Schließen' })).toBeInTheDocument()
  })

  it('offers nothing for a running room but closing it, so no score can be changed and no round steered', () => {
    render(<SiteAdminPage rooms={[EVENING_OF_K7PQM]} onSignIn={() => {}} onCloseRoom={() => {}} />)
    const room = screen.getByRole('region', { name: 'Raum K7PQM' })

    expect(
      within(room)
        .getAllByRole('button')
        .map((button) => button.textContent),
    ).toEqual(['Schließen'])
    expect(within(room).queryByRole('textbox')).not.toBeInTheDocument()
    expect(within(room).queryByRole('spinbutton')).not.toBeInTheDocument()
  })

  it('shows on the overview why the server rejected something the site admin asked for', () => {
    render(
      <SiteAdminPage
        rooms={[EVENING_OF_K7PQM]}
        problem="Diesen Raum gibt es nicht. Prüfe den Code oder eröffne selbst einen Raum."
        onSignIn={() => {}}
        onCloseRoom={() => {}}
      />,
    )

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Diesen Raum gibt es nicht. Prüfe den Code oder eröffne selbst einen Raum.',
    )
  })

  it('says so when there are no rooms', () => {
    render(<SiteAdminPage rooms={[]} onSignIn={() => {}} onCloseRoom={() => {}} />)

    expect(screen.getByText('Gerade gibt es keine Räume.')).toBeInTheDocument()
  })

  it('lists the rooms in the order they were opened, whatever order the server sends them in', () => {
    render(
      <SiteAdminPage
        rooms={[LOBBY_OF_ZX3RT, EVENING_OF_K7PQM]}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
      />,
    )

    expect(
      screen
        .getAllByRole('region', { name: /^Raum / })
        .map((room) => room.getAttribute('aria-label')),
    ).toEqual(['Raum K7PQM', 'Raum ZX3RT'])
  })

  it('shows the compact FriendsDuel crest without the banner', () => {
    render(<SiteAdminPage onSignIn={() => {}} onCloseRoom={() => {}} />)

    const crest = screen.getByRole('img', { name: 'FriendsDuel' })
    expect(within(crest).getByTestId('crest-medal')).toBeInTheDocument()
    expect(within(crest).queryByTestId('crest-banner')).not.toBeInTheDocument()
  })

  it('keeps the plain look without the studio stage', () => {
    render(<SiteAdminPage onSignIn={() => {}} onCloseRoom={() => {}} />)

    expect(screen.getByRole('main')).toBeInTheDocument()
    expect(screen.queryByTestId('stage')).not.toBeInTheDocument()
  })
})
