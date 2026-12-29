import { LeavingRoomContext } from '@/connection/leavingRoom'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import type { RoomView } from '@/generated/messages'
import { ADMIN_CHOOSES, NOT_RATED, ANY_AVATAR, ignoredSettingsControls } from '@/test/rooms'
import { LobbyPage } from './LobbyPage'
import { coloursOf } from '@/test/figureColours'
import { inMenu } from '@/test/phoneMenu'

const room: RoomView = {
  type: 'roomView',
  code: 'K7PQM',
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
  roundTypes: [],
  teams: [
    {
      id: 'RED',
      name: 'Rot',
      players: [
        {
          bot: null,
          nickname: 'Anna',
          admin: true,
          self: false,
          connected: true,
          avatar: ANY_AVATAR,
        },
        {
          bot: null,
          nickname: 'Cleo',
          admin: false,
          self: false,
          connected: false,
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
          self: true,
          connected: true,
          avatar: ANY_AVATAR,
        },
      ],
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
        {
          bot: null,
          nickname: 'Anna',
          admin: true,
          self: true,
          connected: true,
          avatar: ANY_AVATAR,
        },
        {
          bot: null,
          nickname: 'Cleo',
          admin: false,
          self: false,
          connected: false,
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

const roleMovedOnFromTheViewerToBen: RoomView = {
  ...roomSeenByItsAdmin,
  teams: [
    {
      id: 'RED',
      name: 'Rot',
      players: [
        {
          bot: null,
          nickname: 'Anna',
          admin: false,
          self: true,
          connected: true,
          avatar: ANY_AVATAR,
        },
        {
          bot: null,
          nickname: 'Cleo',
          admin: false,
          self: false,
          connected: false,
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
          admin: true,
          self: false,
          connected: true,
          avatar: ANY_AVATAR,
        },
      ],
    },
  ],
}

const roomWithPlaylist: RoomView = {
  ...room,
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
  playlist: [
    { roundType: 'testRound', settings: { points: 30 }, multiplier: 2, hidden: false },
    { roundType: 'testRound', settings: { points: 10 }, multiplier: 1, hidden: false },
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

  it('shows the invitation link as a QR code to scan', () => {
    renderLobby()

    expect(screen.getByRole('img', { name: 'QR-Code mit dem Einladungslink' })).toBeInTheDocument()
  })

  it('shows the room code as a show number, both podiums with figures and the playlist, and offers changing team and leaving', () => {
    renderLobby({ room: roomWithPlaylist })

    expect(screen.getByText('K7PQM')).toHaveClass('show-number')
    for (const team of ['Team Rot', 'Team Blau']) {
      expect(
        within(screen.getByRole('region', { name: team })).getAllByRole('img').length,
      ).toBeGreaterThan(0)
    }
    expect(playlistEntries()).toHaveLength(2)
    expect(screen.getByRole('button', { name: 'Raum verlassen' })).toBeInTheDocument()
    expect(inMenu('Zu Rot wechseln')).toBeInTheDocument()
  })

  it('stands on the studio stage', () => {
    renderLobby()

    expect(within(screen.getByTestId('stage')).getByRole('main')).toBeInTheDocument()
  })

  it('shows the FriendsDuel logo', () => {
    renderLobby()

    expect(screen.getByRole('img', { name: 'FriendsDuel' })).toBeInTheDocument()
  })

  it('shows both teams as podiums with name and colour, the figures of their players standing on them with their nicknames', () => {
    renderLobby()

    for (const [team, name, players] of [
      ['Team Rot', 'Rot', ['Anna', 'Cleo']],
      ['Team Blau', 'Blau', ['Ben']],
    ] as const) {
      const podium = screen.getByRole('region', { name: team })
      expect(within(podium).getByRole('heading', { name })).toBeInTheDocument()
      expect(within(podium).getByTestId('podium-desk')).toHaveClass(
        'panel-team',
        `[--team:var(--team-${name === 'Rot' ? 'red' : 'blue'})]`,
      )
      expect(playersIn(podium)).toEqual(players)
      for (const nickname of players) {
        expect(seatOf(nickname)).toHaveTextContent(nickname)
      }
    }
  })

  it('always stands red on the left and blue on the right, with a free place for a missing player', () => {
    renderLobby()

    const [first, second] = screen.getAllByRole('region', { name: /^Team / })
    expect(first).toHaveAccessibleName('Team Rot')
    expect(within(first).queryByTestId('free-seat')).toBeNull()
    expect(second).toHaveAccessibleName('Team Blau')
    expect(within(second).getAllByTestId('free-seat')).toHaveLength(1)
    expect(screen.getByText('Bei Blau ist noch ein Platz frei!')).toBeInTheDocument()
  })

  it('stands large teams on a phone in two rows, without free places', () => {
    const players = Array.from({ length: 7 }, (_, place) => ({
      ...room.teams[0].players[1],
      nickname: `Spieler ${place + 1}`,
    }))
    renderLobby({ room: { ...room, teams: [{ ...room.teams[0], players }, room.teams[1]] } })

    expect(screen.getByRole('region', { name: 'Team Rot' })).toHaveAttribute('data-size', 'hero')
    expect(screen.queryByTestId('free-seat')).toBeNull()
  })

  it('has on a large screen the buttons and the invitation in the bar at the bottom, and the host between the teams', () => {
    vi.stubGlobal('matchMedia', () => ({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }))
    try {
      renderLobby({ room: roomSeenByItsAdmin })

      const bar = within(screen.getByTestId('footer-bar'))
      expect(bar.getAllByRole('button').map((button) => button.textContent)).toEqual([
        'Abend starten',
        'Einstellungen',
        'Zu Blau wechseln',
        'Raum verlassen',
      ])
      expect(bar.getByText('K7PQM')).toBeInTheDocument()
      expect(bar.getByRole('img', { name: 'QR-Code mit dem Einladungslink' })).toBeInTheDocument()
      expect(screen.getByTestId('lobby-host')).toHaveTextContent(
        'Bei Blau ist noch ein Platz frei!',
      )
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('shows the figure of every player named after the player, with the scarf of the team', () => {
    renderLobby()

    const red = screen.getByRole('region', { name: 'Team Rot' })
    const blue = screen.getByRole('region', { name: 'Team Blau' })
    expect(within(red).getByRole('img', { name: 'Anna' })).toBeInTheDocument()
    expect(within(red).getByRole('img', { name: 'Cleo' })).toBeInTheDocument()
    const ben = within(blue).getByRole('img', { name: 'Ben' })
    for (const scarf of within(ben).getAllByTestId('avatar-scarf')) {
      expect(coloursOf(scarf)).toContain('var(--team-blue)')
    }
  })

  it('shows a player who changed from team red to blue with a blue scarf and otherwise the same figure', () => {
    const { rerender } = render(lobbyWith({}))
    const beforeChange = within(screen.getByRole('img', { name: 'Anna' })).getByTestId(
      'avatar-body',
    ).outerHTML
    const annaInBlue: RoomView = {
      ...room,
      teams: [
        { ...room.teams[0], players: [room.teams[0].players[1]] },
        { ...room.teams[1], players: [...room.teams[1].players, room.teams[0].players[0]] },
      ],
    }

    rerender(lobbyWith({ room: annaInBlue }))

    const anna = within(screen.getByRole('region', { name: 'Team Blau' })).getByRole('img', {
      name: 'Anna',
    })
    for (const scarf of within(anna).getAllByTestId('avatar-scarf')) {
      expect(coloursOf(scarf)).toContain('var(--team-blue)')
    }
    expect(within(anna).getByTestId('avatar-body').outerHTML).toBe(beforeChange)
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

    await user.click(inMenu('Zu Rot wechseln'))

    expect(onChangeTeam).toHaveBeenCalledExactlyOnceWith('RED')
    expect(screen.queryByRole('button', { name: 'Zu Blau wechseln' })).not.toBeInTheDocument()
  })

  it('lets the viewer leave the room without opening the menu', async () => {
    const user = userEvent.setup()
    const leave = vi.fn()
    render(lobbyWith({}, leave))

    await user.click(screen.getByRole('button', { name: 'Raum verlassen' }))

    expect(leave).toHaveBeenCalledOnce()
  })

  it('offers the room admin no controls on any figure or podium, but starting the evening and the settings menu', () => {
    renderLobby({ room: roomWithPlaylistSeenByItsAdmin })

    for (const team of ['Team Rot', 'Team Blau']) {
      expect(within(screen.getByRole('region', { name: team })).queryByRole('button')).toBeNull()
    }
    expect(screen.getByRole('button', { name: 'Abend starten' })).toBeInTheDocument()
    expect(inMenu('Einstellungen')).toBeInTheDocument()
  })

  it('offers the room admin no actions on their own seat, where changing team is enough', () => {
    renderLobby({ room: roomSeenByItsAdmin })

    expect(within(seatOf('Anna')!).queryByRole('button')).toBeNull()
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

  it('shows the room admin too the playlist with round type and multiplier but no way to change it', () => {
    renderLobby({ room: roomWithPlaylistSeenByItsAdmin })

    expect(playlistEntries()[0]).toHaveTextContent(/Testrunde.*30 Punkte.*×2/)
    const playlist = screen.getByRole('region', { name: 'Playlist' })
    expect(within(playlist).queryByRole('button')).toBeNull()
    expect(within(playlist).queryByRole('combobox')).toBeNull()
  })

  it('offers an ordinary player no way to change the playlist', () => {
    renderLobby({ room: roomWithPlaylist })

    const playlist = screen.getByRole('region', { name: 'Playlist' })
    expect(within(playlist).queryByRole('button')).toBeNull()
    expect(within(playlist).queryByRole('combobox')).toBeNull()
  })

  it('says so while the playlist is still empty', () => {
    renderLobby()

    expect(screen.getByRole('region', { name: 'Playlist' })).toHaveTextContent('Noch keine Runden')
  })

  it('shows an entry of a round type this version of the page does not know by its name', () => {
    renderLobby({
      room: {
        ...roomWithPlaylist,
        roundTypes: [
          {
            botsCanPlay: false,
            thinkingBotsCanPlay: false,
            id: 'quizRound',
            name: 'Quizrunde',
            defaultSettings: {},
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
        playlist: [{ roundType: 'quizRound', settings: {}, multiplier: 1, hidden: false }],
      },
    })

    expect(playlistEntries()[0]).toHaveTextContent(/Quizrunde.*×1/)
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

  it('offers the room admin the settings menu', () => {
    renderLobby({ room: roomSeenByItsAdmin })

    expect(inMenu('Einstellungen')).toBeInTheDocument()
  })

  it('offers an ordinary player no settings menu', () => {
    renderLobby()

    expect(screen.queryByRole('button', { name: 'Admin-Menü' })).toBeNull()
  })

  it('closes the open settings menu and no longer offers it once the role room admin moves on', async () => {
    const user = userEvent.setup()
    const { rerender } = render(lobbyWith({ room: roomSeenByItsAdmin }))
    await user.click(inMenu('Einstellungen'))

    rerender(lobbyWith({ room: roleMovedOnFromTheViewerToBen }))

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Admin-Menü' })).toBeNull()
  })

  it('shows why the server rejected a lobby action', () => {
    renderLobby({ problem: 'Das darf nur der Raum-Admin.' })

    expect(screen.getByRole('alert')).toHaveTextContent('Das darf nur der Raum-Admin.')
  })
})

function renderLobby(props: Partial<ComponentProps<typeof LobbyPage>> = {}) {
  render(lobbyWith(props))
}

function lobbyWith(props: Partial<ComponentProps<typeof LobbyPage>>, leave = vi.fn()) {
  return (
    <LeavingRoomContext value={{ leave, duringEvening: false, plays: true }}>
      <LobbyPage
        room={room}
        onChangeTeam={vi.fn()}
        settingsControls={ignoredSettingsControls()}
        onStartMatch={vi.fn()}
        {...props}
      />
    </LeavingRoomContext>
  )
}

function describedAs(term: string) {
  return screen.getByText(term, { selector: 'dt' }).nextElementSibling
}

function seatOf(nickname: string) {
  return screen.getByRole('img', { name: nickname }).closest('li')
}

function playersIn(team: HTMLElement) {
  return within(team)
    .getAllByRole('img')
    .map((figure) => figure.getAttribute('aria-label'))
}

function playlistEntries() {
  return within(screen.getByRole('region', { name: 'Playlist' })).getAllByRole('listitem')
}
