import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import type { RoomView } from '@/generated/messages'
import { ignoredSettingsControls } from '@/test/rooms'
import { RoomSettingsMenu } from './RoomSettingsMenu'

const lobbySeenByItsAdmin: RoomView = {
  type: 'roomView',
  code: 'K7QM',
  phase: 'LOBBY',
  serverTime: 0,
  match: null,
  playlist: [],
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
}

describe('RoomSettingsMenu', () => {
  it('opens with the sections Raum, Playlist, Spiele, Spieler and Punkte', async () => {
    const user = userEvent.setup()
    renderMenu()

    await user.click(screen.getByRole('button', { name: 'Einstellungen' }))

    const menu = screen.getByRole('dialog', { name: 'Einstellungen' })
    expect(
      within(menu)
        .getAllByRole('tab')
        .map((tab) => tab.textContent),
    ).toEqual(['Raum', 'Playlist', 'Spiele', 'Spieler', 'Punkte'])
  })

  it('shows the code of the room and its invitation link in the section Raum', async () => {
    const user = userEvent.setup()
    renderMenu()

    await user.click(screen.getByRole('button', { name: 'Einstellungen' }))

    const section = screen.getByRole('tabpanel', { name: 'Raum' })
    expect(section).toHaveTextContent('K7QM')
    expect(section).toHaveTextContent(`${window.location.origin}/r/K7QM`)
  })

  it('shows in the open section why the server rejected an action', async () => {
    const user = userEvent.setup()
    renderMenu({ problem: 'Das darf nur der Raum-Admin.' })

    await user.click(screen.getByRole('button', { name: 'Einstellungen' }))
    await user.click(screen.getByRole('tab', { name: 'Spieler' }))

    expect(
      within(screen.getByRole('tabpanel', { name: 'Spieler' })).getByRole('alert'),
    ).toHaveTextContent('Das darf nur der Raum-Admin.')
  })

  it('closes again without changing anything', async () => {
    const user = userEvent.setup()
    renderMenu()
    await user.click(screen.getByRole('button', { name: 'Einstellungen' }))

    await user.click(screen.getByRole('button', { name: 'Schließen' }))

    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('adds a round to the playlist in the section Playlist', async () => {
    const user = userEvent.setup()
    const controls = ignoredSettingsControls()
    renderMenu({ controls })
    await user.click(screen.getByRole('button', { name: 'Einstellungen' }))

    await user.click(screen.getByRole('tab', { name: 'Playlist' }))
    await user.click(screen.getByRole('button', { name: 'Zur Playlist hinzufügen' }))

    expect(controls.onAddPlaylistEntry).toHaveBeenCalledExactlyOnceWith('testRound')
  })

  it('moves a player to the other team in the section Spieler', async () => {
    const user = userEvent.setup()
    const controls = ignoredSettingsControls()
    renderMenu({ controls })
    await user.click(screen.getByRole('button', { name: 'Einstellungen' }))

    await user.click(screen.getByRole('tab', { name: 'Spieler' }))
    await user.click(screen.getByRole('button', { name: 'Ben nach Rot verschieben' }))

    expect(controls.onMovePlayer).toHaveBeenCalledExactlyOnceWith('Ben', 'RED')
  })

  it('shows in the section Punkte that there are points only once the evening runs', async () => {
    const user = userEvent.setup()
    renderMenu()
    await user.click(screen.getByRole('button', { name: 'Einstellungen' }))

    await user.click(screen.getByRole('tab', { name: 'Punkte' }))

    expect(screen.getByRole('tabpanel', { name: 'Punkte' })).toHaveTextContent(
      'Punkte gibt es erst mit dem Abend.',
    )
  })
})

function renderMenu(props: Partial<ComponentProps<typeof RoomSettingsMenu>> = {}) {
  render(
    <RoomSettingsMenu room={lobbySeenByItsAdmin} controls={ignoredSettingsControls()} {...props} />,
  )
}
