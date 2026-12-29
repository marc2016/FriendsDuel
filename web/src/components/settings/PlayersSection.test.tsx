import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import type { RoomView } from '@/generated/messages'
import { ADMIN_CHOOSES, NOT_RATED, ANY_AVATAR, ignoredSettingsControls } from '@/test/rooms'
import { PlayersSection } from './PlayersSection'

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
  roundTypes: [],
  playlist: [],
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
          controls={{
            onAddBot: vi.fn(),
            onMovePlayer: vi.fn(),
            onRemovePlayer: vi.fn(),
            onHandOverAdmin: vi.fn(),
            aiKeys: ignoredSettingsControls().aiKeys,
          }}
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

  it('hands the role room admin back to the television that runs the room without playing', async () => {
    const user = userEvent.setup()
    const onHandOverAdmin = vi.fn()
    renderSection(
      { onHandOverAdmin },
      {
        ...lobbySeenByItsAdmin,
        directors: [{ nickname: 'Regie', admin: false, self: false, connected: true }],
      },
    )

    await user.click(screen.getByRole('button', { name: 'Regie zum Raum-Admin machen' }))

    expect(onHandOverAdmin).toHaveBeenCalledExactlyOnceWith('Regie')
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

describe('PlayersSection with bots', () => {
  const withBot: RoomView = {
    ...lobbySeenByItsAdmin,
    roundTypes: [
      {
        id: 'estimationDuel',
        name: 'Schätzduell',
        defaultSettings: {},
        settingsChoices: null,
        offered: true,
        notOfferedReason: null,
        botsCanPlay: true,
        thinkingBotsCanPlay: false,
        description: 'Eine Runde für die Tests, in der zuerst buzzern Punkte bringt.',
        steps: ['Erst dies.', 'Dann das.', 'Am Ende Punkte.'],
        lineup: 'EVERYONE' as const,
        level: 'BEGINNER' as const,
        minutes: 5,
      },
      {
        id: 'whoAmI',
        name: 'Wer bin ich?',
        defaultSettings: {},
        settingsChoices: null,
        offered: true,
        notOfferedReason: null,
        botsCanPlay: false,
        thinkingBotsCanPlay: false,
        description: 'Eine Runde für die Tests, in der zuerst buzzern Punkte bringt.',
        steps: ['Erst dies.', 'Dann das.', 'Am Ende Punkte.'],
        lineup: 'EVERYONE' as const,
        level: 'BEGINNER' as const,
        minutes: 5,
      },
    ],
    teams: lobbySeenByItsAdmin.teams.map((team) =>
      team.id === 'BLUE'
        ? {
            ...team,
            players: [
              ...team.players,
              {
                nickname: 'Byte',
                admin: false,
                self: false,
                connected: true,
                avatar: { ...ANY_AVATAR, build: 'ROBOT' },
                bot: 'MEDIUM',
              },
            ],
          }
        : team,
    ),
  }

  it('brings in a bot with the chosen level, by default into the smaller team', async () => {
    const user = userEvent.setup()
    const onAddBot = vi.fn()
    renderSection({ onAddBot }, withBot)

    await user.click(screen.getByRole('button', { name: 'Schwer' }))
    await user.click(screen.getByRole('button', { name: 'Bot hinzufügen' }))
    await user.click(screen.getByRole('button', { name: 'Blau' }))
    await user.click(screen.getByRole('button', { name: 'Bot hinzufügen' }))

    expect(onAddBot.mock.calls).toEqual([
      ['HARD', null],
      ['HARD', 'BLUE'],
    ])
  })

  it('names the level of a bot and offers no admin role for it', () => {
    renderSection({}, withBot)

    expect(screen.getByText('Bot · Mittel')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Byte entfernen' })).toBeEnabled()
    expect(screen.queryByRole('button', { name: 'Byte zum Raum-Admin machen' })).toBeNull()
  })

  it('shows in which games bots play along', () => {
    renderSection({}, withBot)

    const games = screen.getByRole('list', { name: 'Spiele für Bots' })
    expect(games).toHaveTextContent('Schätzduell')
    expect(games).toHaveTextContent('Wer bin ich? (Bots setzen aus)')
  })

  it('offers no thinking bots while the server has no language model', () => {
    renderSection({}, withBot)

    expect(screen.queryByRole('group', { name: 'KI-Bots' })).toBeNull()
  })

  it('brings in a thinking bot and shows the games it plays along in', async () => {
    const user = userEvent.setup()
    const onAddBot = vi.fn()
    const thinking: RoomView = {
      ...withBot,
      roundTypes: withBot.roundTypes.map((type) => ({ ...type, thinkingBotsCanPlay: true })),
    }
    renderSection({ onAddBot }, thinking)

    const games = screen.getByRole('list', { name: 'Spiele für Bots' })
    expect(games).toHaveTextContent('Wer bin ich? (Bots setzen aus)')

    await user.click(screen.getByRole('button', { name: 'KI Bluffer' }))
    expect(screen.getByRole('button', { name: 'KI Bluffer' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(games).not.toHaveTextContent('Bots setzen aus')
    await user.click(screen.getByRole('button', { name: 'Bot hinzufügen' }))

    expect(onAddBot).toHaveBeenCalledWith('BLUFFER', null)
  })

  it('names a thinking bot by its personality', () => {
    renderSection(
      {},
      {
        ...withBot,
        teams: withBot.teams.map((team) => ({
          ...team,
          players: team.players.map((player) =>
            player.bot ? { ...player, bot: 'QUIZ_ACE' as const } : player,
          ),
        })),
      },
    )

    expect(screen.getByText('Bot · KI · Quiz-Ass')).toBeInTheDocument()
  })

  it('brings in no bots once the evening runs', () => {
    renderSection({}, { ...withBot, phase: 'ROUND_BREAK' })

    expect(screen.queryByRole('region', { name: 'Bot dazuholen' })).toBeNull()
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
        onAddBot: vi.fn(),
        onMovePlayer: vi.fn(),
        onRemovePlayer: vi.fn(),
        onHandOverAdmin: vi.fn(),
        aiKeys: ignoredSettingsControls().aiKeys,
        ...controls,
      }}
    />,
  )
}
