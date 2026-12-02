import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import type { RoomView } from '@/generated/messages'
import { LobbyPage } from './LobbyPage'

vi.mock('@/rounds/roundTypes', async (importOriginal) => {
  const original = await importOriginal<typeof import('@/rounds/roundTypes')>()
  return {
    ...original,
    ROUND_TYPE_BLOCKS: {
      ...original.ROUND_TYPE_BLOCKS,
      guessingRound: { summary: () => '', SettingsFields: () => null },
    },
  }
})

const room: RoomView = {
  type: 'roomView',
  code: 'K7PQM',
  phase: 'LOBBY',
  serverTime: 0,
  match: null,
  playlist: [],
  roundTypes: [],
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

const roomWithPlaylist: RoomView = {
  ...room,
  roundTypes: [{ id: 'testRound', name: 'Testrunde', defaultSettings: { points: 10 } }],
  playlist: [
    { roundType: 'testRound', settings: { points: 30 }, multiplier: 2 },
    { roundType: 'testRound', settings: { points: 10 }, multiplier: 1 },
  ],
}

const roomWithPlaylistSeenByItsAdmin: RoomView = {
  ...roomSeenByItsAdmin,
  roundTypes: roomWithPlaylist.roundTypes,
  playlist: roomWithPlaylist.playlist,
}

describe('LobbyPage', () => {
  it('shows the room code and the invitation link that contains it', () => {
    renderLobby()

    expect(describedAs('Raum-Code')).toHaveTextContent('K7PQM')
    expect(describedAs('Einladungslink')).toHaveTextContent(`${window.location.origin}/r/K7PQM`)
  })

  it('stands on the studio stage', () => {
    renderLobby()

    expect(within(screen.getByTestId('stage')).getByRole('main')).toBeInTheDocument()
  })

  it('shows the FriendsDuel logo', () => {
    renderLobby()

    expect(screen.getByRole('img', { name: 'FriendsDuel' })).toBeInTheDocument()
  })

  it('frames the room code with stage lights', () => {
    renderLobby()

    expect(within(screen.getByTestId('stage-lights')).getByText('K7PQM')).toBeInTheDocument()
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

  it('shows every participant the playlist in its order with round type, settings and multiplier', () => {
    renderLobby({ room: roomWithPlaylist })

    const entries = playlistEntries()
    expect(entries).toHaveLength(2)
    expect(entries[0]).toHaveTextContent(/Testrunde.*30 Punkte.*×2/)
    expect(entries[1]).toHaveTextContent(/Testrunde.*10 Punkte.*×1/)
  })

  it('lets the room admin add a round type with its own settings to the playlist', async () => {
    const user = userEvent.setup()
    const onAddPlaylistEntry = vi.fn()
    renderLobby({ room: roomWithPlaylistSeenByItsAdmin, onAddPlaylistEntry })

    await user.selectOptions(screen.getByLabelText('Rundentyp'), 'Testrunde')
    await user.clear(screen.getByLabelText('Punkte'))
    await user.type(screen.getByLabelText('Punkte'), '30')
    await user.click(screen.getByRole('button', { name: 'Zur Playlist hinzufügen' }))

    expect(onAddPlaylistEntry).toHaveBeenCalledExactlyOnceWith('testRound', { points: 30 })
  })

  it('lets the room admin remove an entry from the playlist', async () => {
    const user = userEvent.setup()
    const onRemovePlaylistEntry = vi.fn()
    renderLobby({ room: roomWithPlaylistSeenByItsAdmin, onRemovePlaylistEntry })

    await user.click(screen.getByRole('button', { name: 'Runde 2 entfernen' }))

    expect(onRemovePlaylistEntry).toHaveBeenCalledExactlyOnceWith(1)
  })

  it('lets the room admin move an entry up in the playlist', async () => {
    const user = userEvent.setup()
    const onMovePlaylistEntry = vi.fn()
    renderLobby({ room: roomWithPlaylistSeenByItsAdmin, onMovePlaylistEntry })

    await user.click(screen.getByRole('button', { name: 'Runde 2 nach oben' }))

    expect(onMovePlaylistEntry).toHaveBeenCalledExactlyOnceWith(1, 0)
  })

  it('lets the room admin move an entry down in the playlist', async () => {
    const user = userEvent.setup()
    const onMovePlaylistEntry = vi.fn()
    renderLobby({ room: roomWithPlaylistSeenByItsAdmin, onMovePlaylistEntry })

    await user.click(screen.getByRole('button', { name: 'Runde 1 nach unten' }))

    expect(onMovePlaylistEntry).toHaveBeenCalledExactlyOnceWith(0, 1)
  })

  it('offers no way up for the first entry and no way down for the last', () => {
    renderLobby({ room: roomWithPlaylistSeenByItsAdmin })

    expect(screen.queryByRole('button', { name: 'Runde 1 nach oben' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Runde 2 nach unten' })).toBeNull()
  })

  it('lets the room admin set the multiplier of an entry', async () => {
    const user = userEvent.setup()
    const onSetMultiplier = vi.fn()
    renderLobby({ room: roomWithPlaylistSeenByItsAdmin, onSetMultiplier })

    await user.selectOptions(screen.getByLabelText('Multiplikator Runde 2'), '3')

    expect(onSetMultiplier).toHaveBeenCalledExactlyOnceWith(1, 3)
  })

  it('offers an ordinary player no way to change the playlist', () => {
    renderLobby({ room: roomWithPlaylist })

    const playlist = screen.getByRole('region', { name: 'Playlist' })
    expect(within(playlist).queryByRole('button')).toBeNull()
    expect(within(playlist).queryByRole('combobox')).toBeNull()
  })

  it('tells the room admin when no round type is offered', () => {
    renderLobby({ room: roomSeenByItsAdmin })

    const playlist = screen.getByRole('region', { name: 'Playlist' })
    expect(playlist).toHaveTextContent('Zurzeit ist kein Rundentyp verfügbar.')
    expect(within(playlist).queryByRole('button', { name: 'Zur Playlist hinzufügen' })).toBeNull()
  })

  it('says so while the playlist is still empty', () => {
    renderLobby()

    expect(screen.getByRole('region', { name: 'Playlist' })).toHaveTextContent('Noch keine Runden')
  })

  it('shows an entry of a round type this version of the page does not know by its name', () => {
    renderLobby({
      room: {
        ...roomWithPlaylist,
        roundTypes: [{ id: 'quizRound', name: 'Quizrunde', defaultSettings: {} }],
        playlist: [{ roundType: 'quizRound', settings: {}, multiplier: 1 }],
      },
    })

    expect(playlistEntries()[0]).toHaveTextContent(/Quizrunde.*×1/)
  })

  it('offers the room admin only round types this version of the page can set up', async () => {
    const user = userEvent.setup()
    const onAddPlaylistEntry = vi.fn()
    renderLobby({
      room: {
        ...roomWithPlaylistSeenByItsAdmin,
        roundTypes: [
          { id: 'quizRound', name: 'Quizrunde', defaultSettings: {} },
          ...roomWithPlaylistSeenByItsAdmin.roundTypes,
        ],
      },
      onAddPlaylistEntry,
    })

    const choices = within(screen.getByLabelText('Rundentyp')).getAllByRole('option')
    expect(choices.map((choice) => choice.textContent)).toEqual(['Testrunde'])
    await user.click(screen.getByRole('button', { name: 'Zur Playlist hinzufügen' }))
    expect(onAddPlaylistEntry).toHaveBeenCalledExactlyOnceWith('testRound', { points: 10 })
  })

  it('keeps the choice of round type valid when the offered round types change', async () => {
    const user = userEvent.setup()
    const onAddPlaylistEntry = vi.fn()
    const guessingRound = {
      id: 'guessingRound',
      name: 'Schätzrunde',
      defaultSettings: { guesses: 3 },
    }
    const { rerender } = render(
      lobbyWith({
        room: {
          ...roomWithPlaylistSeenByItsAdmin,
          roundTypes: [guessingRound, ...roomWithPlaylistSeenByItsAdmin.roundTypes],
        },
        onAddPlaylistEntry,
      }),
    )
    await user.selectOptions(screen.getByLabelText('Rundentyp'), 'Testrunde')

    rerender(
      lobbyWith({
        room: { ...roomWithPlaylistSeenByItsAdmin, roundTypes: [guessingRound] },
        onAddPlaylistEntry,
      }),
    )
    await user.click(screen.getByRole('button', { name: 'Zur Playlist hinzufügen' }))

    expect(screen.getByLabelText('Rundentyp')).toHaveValue('guessingRound')
    expect(onAddPlaylistEntry).toHaveBeenCalledExactlyOnceWith('guessingRound', { guesses: 3 })
  })

  it('lets the room admin start the evening', async () => {
    const user = userEvent.setup()
    const onStartMatch = vi.fn()
    renderLobby({ room: roomWithPlaylistSeenByItsAdmin, onStartMatch })

    await user.click(screen.getByRole('button', { name: 'Abend starten' }))

    expect(onStartMatch).toHaveBeenCalledOnce()
  })

  it('offers an ordinary player no way to start the evening', () => {
    renderLobby({ room: roomWithPlaylist })

    expect(screen.queryByRole('button', { name: 'Abend starten' })).toBeNull()
  })

  it('shows why the server rejected a lobby action', () => {
    renderLobby({ problem: 'Das darf nur der Raum-Admin.' })

    expect(screen.getByRole('alert')).toHaveTextContent('Das darf nur der Raum-Admin.')
  })
})

function renderLobby(props: Partial<ComponentProps<typeof LobbyPage>> = {}) {
  render(lobbyWith(props))
}

function lobbyWith(props: Partial<ComponentProps<typeof LobbyPage>>) {
  return (
    <LobbyPage
      room={room}
      onChangeTeam={vi.fn()}
      onLeave={vi.fn()}
      onRemovePlayer={vi.fn()}
      onMovePlayer={vi.fn()}
      onAddPlaylistEntry={vi.fn()}
      onRemovePlaylistEntry={vi.fn()}
      onMovePlaylistEntry={vi.fn()}
      onSetMultiplier={vi.fn()}
      onStartMatch={vi.fn()}
      {...props}
    />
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

function playlistEntries() {
  return within(screen.getByRole('region', { name: 'Playlist' })).getAllByRole('listitem')
}
