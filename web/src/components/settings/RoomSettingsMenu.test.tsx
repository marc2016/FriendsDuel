import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import type { RoomView } from '@/generated/messages'
import { ADMIN_CHOOSES, NOT_RATED, ANY_AVATAR, ignoredSettingsControls } from '@/test/rooms'
import { RoomSettingsMenu } from './RoomSettingsMenu'

const lobbySeenByItsAdmin: RoomView = {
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
  playlist: [],
  roundTypes: [
    {
      botsCanPlay: false,
      thinkingBotsCanPlay: false,
      id: 'testRound',
      name: 'Testrunde',
      defaultSettings: { points: 10 },
      settingsChoices: null,
      offered: true,
      notOfferedReason: null,
      description: 'Eine Runde für die Tests, in der zuerst buzzern Punkte bringt.',
      steps: ['Erst dies.', 'Dann das.', 'Am Ende Punkte.'],
      lineup: 'EVERYONE' as const,
      level: 'BEGINNER' as const,
      minutes: 5,
    },
  ],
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

describe('RoomSettingsMenu', () => {
  it('opens with the sections Raum, Playlist, Spiele, Spieler and Punkte', async () => {
    const user = userEvent.setup()
    renderMenu()

    await user.click(screen.getByRole('button', { name: 'Einstellungen' }))

    const menu = screen.getByRole('dialog', { name: 'Spielleitung' })
    expect(
      within(menu)
        .getAllByRole('tab')
        .map((tab) => tab.querySelector('span')?.textContent),
    ).toEqual(['Raum', 'Playlist', 'Spiele', 'Spieler', 'Punkte'])
  })

  it('shows the code of the room and its invitation link, also as a QR code, in the section Raum', async () => {
    const user = userEvent.setup()
    renderMenu()

    await user.click(screen.getByRole('button', { name: 'Einstellungen' }))

    const section = screen.getByRole('tabpanel', { name: 'Raum' })
    expect(section).toHaveTextContent('K7QM')
    expect(section).toHaveTextContent(`${window.location.origin}/r/K7QM`)
    expect(
      within(section).getByRole('img', { name: 'QR-Code mit dem Einladungslink' }),
    ).toBeInTheDocument()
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
    await user.click(screen.getByRole('button', { name: 'Testrunde hinzufügen' }))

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

  it('saves a changed setting of a round in the section Spiele by itself and shows why the server rejected it', async () => {
    const user = userEvent.setup()
    const controls = ignoredSettingsControls()
    const room = {
      ...lobbySeenByItsAdmin,
      playlist: [
        { roundType: 'testRound', settings: { points: 10 }, multiplier: 1, hidden: false },
      ],
    }
    const { rerender } = render(<RoomSettingsMenu room={room} controls={controls} />)
    await user.click(screen.getByRole('button', { name: 'Einstellungen' }))
    await user.click(screen.getByRole('tab', { name: 'Playlist' }))
    await user.click(screen.getByRole('button', { name: 'Runde 1 einstellen' }))
    const section = screen.getByRole('tabpanel', { name: 'Spiele' })
    expect(section).toHaveTextContent('Runde 1 von 1')
    expect(section).toHaveTextContent('Testrunde')
    await user.clear(within(section).getByLabelText('Punkte'))
    await user.type(within(section).getByLabelText('Punkte'), '0')
    await waitFor(() =>
      expect(controls.onSetPlaylistEntrySettings).toHaveBeenCalledExactlyOnceWith(0, {
        points: 0,
      }),
    )
    expect(screen.queryByRole('button', { name: /übernehmen/ })).toBeNull()

    rerender(
      <RoomSettingsMenu
        room={room}
        controls={controls}
        problem="Die Testrunde braucht mindestens 1 Punkt."
      />,
    )

    expect(within(section).getByRole('alert')).toHaveTextContent(
      'Die Testrunde braucht mindestens 1 Punkt.',
    )
    expect(within(section).getByLabelText('Punkte')).toHaveValue(0)
  })
})

function renderMenu(props: Partial<ComponentProps<typeof RoomSettingsMenu>> = {}) {
  render(
    <RoomSettingsMenu room={lobbySeenByItsAdmin} controls={ignoredSettingsControls()} {...props} />,
  )
}
