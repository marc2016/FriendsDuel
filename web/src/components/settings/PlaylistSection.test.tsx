import { createEvent, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import type { RoomView } from '@/generated/messages'
import { ADMIN_CHOOSES, NOT_RATED, ANY_AVATAR } from '@/test/rooms'
import { PlaylistSection } from './PlaylistSection'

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

const guessingRound = {
  id: 'guessingRound',
  name: 'Schätzrunde',
  defaultSettings: { guesses: 3 },
  settingsChoices: null,
  offered: true,
  notOfferedReason: null,
  description: 'Eine Runde für die Tests, in der zuerst buzzern Punkte bringt.',
  steps: ['Erst dies.', 'Dann das.', 'Am Ende Punkte.'],
  lineup: 'EVERYONE' as const,
  level: 'BEGINNER' as const,
  minutes: 5,
  botsCanPlay: false,
  thinkingBotsCanPlay: false,
}

const lobbyWithPlaylist: RoomView = {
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
    { id: 'BLUE', name: 'Blau', players: [] },
  ],
}

describe('PlaylistSection', () => {
  it('shows every offered game as a card with cover, name, short description and facts line', () => {
    renderSection()

    const card = within(screen.getByRole('group', { name: 'Spiele' })).getByRole('article', {
      name: 'Testrunde',
    })
    expect(card).toHaveTextContent('Eine Runde für die Tests, in der zuerst buzzern Punkte bringt.')
    expect(card).toHaveTextContent('Alle gleichzeitig · ca. 5 Min.')
    expect(card.querySelector('[data-cover="card"][data-round-type="testRound"]')).not.toBeNull()
  })

  it('adds a round type to the playlist by asking only for the round type', async () => {
    const user = userEvent.setup()
    const onAddPlaylistEntry = vi.fn()
    renderSection({ onAddPlaylistEntry })

    await user.click(screen.getByRole('button', { name: 'Testrunde hinzufügen' }))

    expect(onAddPlaylistEntry).toHaveBeenCalledExactlyOnceWith('testRound')
    expect(screen.queryByLabelText('Punkte')).toBeNull()
  })

  it('shows every round with its round type, the summary of its settings and its multiplier', () => {
    renderSection()

    const entries = screen.getAllByRole('listitem')
    expect(entries).toHaveLength(2)
    expect(entries[0]).toHaveTextContent(/1\. Testrunde.*30 Punkte/)
    expect(within(entries[0]).getByLabelText('Multiplikator Runde 1')).toHaveValue('2')
    expect(entries[1]).toHaveTextContent(/2\. Testrunde.*10 Punkte/)
    expect(within(entries[1]).getByLabelText('Multiplikator Runde 2')).toHaveValue('1')
  })

  it('sets the multiplier of an entry', async () => {
    const user = userEvent.setup()
    const onSetMultiplier = vi.fn()
    renderSection({ onSetMultiplier })

    await user.selectOptions(screen.getByLabelText('Multiplikator Runde 2'), '3')

    expect(onSetMultiplier).toHaveBeenCalledExactlyOnceWith(1, 3)
  })

  it('removes an entry from the playlist', async () => {
    const user = userEvent.setup()
    const onRemovePlaylistEntry = vi.fn()
    renderSection({ onRemovePlaylistEntry })

    await user.click(screen.getByRole('button', { name: 'Runde 2 entfernen' }))

    expect(onRemovePlaylistEntry).toHaveBeenCalledExactlyOnceWith(1)
  })

  it('moves an entry up in the playlist', async () => {
    const user = userEvent.setup()
    const onMovePlaylistEntry = vi.fn()
    renderSection({ onMovePlaylistEntry })

    await user.click(screen.getByRole('button', { name: 'Runde 2 nach oben' }))

    expect(onMovePlaylistEntry).toHaveBeenCalledExactlyOnceWith(1, 0)
  })

  it('moves an entry down in the playlist', async () => {
    const user = userEvent.setup()
    const onMovePlaylistEntry = vi.fn()
    renderSection({ onMovePlaylistEntry })

    await user.click(screen.getByRole('button', { name: 'Runde 1 nach unten' }))

    expect(onMovePlaylistEntry).toHaveBeenCalledExactlyOnceWith(0, 1)
  })

  it('offers no way up for the first entry and no way down for the last', () => {
    renderSection()

    expect(screen.queryByRole('button', { name: 'Runde 1 nach oben' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Runde 2 nach unten' })).toBeNull()
  })

  it('says so when no round type is offered', () => {
    renderSection({}, { ...lobbyWithPlaylist, roundTypes: [] })

    expect(screen.getByText('Zurzeit ist kein Rundentyp verfügbar.')).toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'Spiele' })).toBeNull()
  })

  it('takes the card of a game away as soon as the server no longer offers it', () => {
    const offeredTestRound = lobbyWithPlaylist.roundTypes[0]
    const { rerender } = render(
      sectionWith({}, { ...lobbyWithPlaylist, roundTypes: [guessingRound, offeredTestRound] }),
    )

    rerender(
      sectionWith(
        {},
        {
          ...lobbyWithPlaylist,
          roundTypes: [guessingRound, { ...offeredTestRound, offered: false }],
        },
      ),
    )

    expect(offeredGames()).toEqual(['Schätzrunde'])
  })

  it('offers a round type in the open selection as soon as the server offers it', () => {
    const { rerender } = render(
      sectionWith({}, { ...lobbyWithPlaylist, roundTypes: [guessingRound] }),
    )

    rerender(
      sectionWith(
        {},
        { ...lobbyWithPlaylist, roundTypes: [guessingRound, ...lobbyWithPlaylist.roundTypes] },
      ),
    )

    expect(offeredGames()).toEqual(['Schätzrunde', 'Testrunde'])
  })

  it('offers only the round types the server offers right now, but keeps the name of an entry of another', () => {
    renderSection(
      {},
      {
        ...lobbyWithPlaylist,
        roundTypes: [guessingRound, { ...lobbyWithPlaylist.roundTypes[0], offered: false }],
      },
    )

    expect(offeredGames()).toEqual(['Schätzrunde'])
    expect(screen.getAllByRole('listitem')[0]).toHaveTextContent(/1\. Testrunde.*30 Punkte/)
  })

  it('lists the round types that are not offered right now with the reason', () => {
    renderSection(
      {},
      {
        ...lobbyWithPlaylist,
        roundTypes: [
          guessingRound,
          {
            ...lobbyWithPlaylist.roundTypes[0],
            offered: false,
            notOfferedReason: 'Im Admin-Bereich ausgeschaltet.',
            description: 'Eine Runde für die Tests, in der zuerst buzzern Punkte bringt.',
            steps: ['Erst dies.', 'Dann das.', 'Am Ende Punkte.'],
            lineup: 'EVERYONE' as const,
            level: 'BEGINNER' as const,
            minutes: 5,
          },
        ],
      },
    )

    expect(screen.getByRole('group', { name: 'Gerade nicht verfügbar' })).toHaveTextContent(
      'Testrunde – Im Admin-Bereich ausgeschaltet.',
    )
    // Only the rounds of the playlist are list items.
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
  })

  it('still lists the round types that are not offered when none is offered', () => {
    renderSection(
      {},
      {
        ...lobbyWithPlaylist,
        roundTypes: [
          {
            ...lobbyWithPlaylist.roundTypes[0],
            offered: false,
            notOfferedReason: 'Im Admin-Bereich ausgeschaltet.',
            description: 'Eine Runde für die Tests, in der zuerst buzzern Punkte bringt.',
            steps: ['Erst dies.', 'Dann das.', 'Am Ende Punkte.'],
            lineup: 'EVERYONE' as const,
            level: 'BEGINNER' as const,
            minutes: 5,
          },
        ],
      },
    )

    expect(screen.getByText('Zurzeit ist kein Rundentyp verfügbar.')).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Gerade nicht verfügbar' })).toHaveTextContent(
      'Testrunde – Im Admin-Bereich ausgeschaltet.',
    )
  })

  it('lists nothing as not available while the evening runs', () => {
    renderSection(
      {},
      {
        ...lobbyWithPlaylist,
        phase: 'ROUND_BREAK',
        roundTypes: [{ ...lobbyWithPlaylist.roundTypes[0], offered: false }],
      },
    )

    expect(screen.queryByRole('group', { name: 'Gerade nicht verfügbar' })).toBeNull()
  })

  it('offers only round types this version of the page can set up', () => {
    renderSection(
      {},
      {
        ...lobbyWithPlaylist,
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
          ...lobbyWithPlaylist.roundTypes,
        ],
      },
    )

    expect(offeredGames()).toEqual(['Testrunde'])
  })

  it('narrows the games to add down to one level and to a searched word', async () => {
    const user = userEvent.setup()
    renderSection(
      {},
      {
        ...lobbyWithPlaylist,
        roundTypes: [...lobbyWithPlaylist.roundTypes, { ...guessingRound, level: 'EXPERT' }],
      },
    )
    expect(offeredGames()).toEqual(['Testrunde', 'Schätzrunde'])

    await user.click(screen.getByRole('button', { name: 'Experte' }))
    expect(offeredGames()).toEqual(['Schätzrunde'])

    await user.click(screen.getByRole('button', { name: 'Alle' }))
    await user.type(screen.getByRole('searchbox', { name: 'Spiel suchen' }), 'testr')
    expect(offeredGames()).toEqual(['Testrunde'])
  })

  it('offers the order and the preview of the evening with a short explanation', async () => {
    const user = userEvent.setup()
    const onSetEveningOrder = vi.fn()
    const onSetEveningPreview = vi.fn()
    renderSection({ onSetEveningOrder, onSetEveningPreview })

    const order = screen.getByRole('group', { name: 'Reihenfolge' })
    expect(within(order).getByRole('radio', { name: /Feste Reihenfolge/ })).toBeChecked()
    expect(order).toHaveTextContent('Glücksrad')
    await user.click(within(order).getByRole('radio', { name: /Glücksrad/ }))
    expect(onSetEveningOrder).toHaveBeenCalledExactlyOnceWith('WHEEL')

    const preview = screen.getByRole('group', { name: 'Vorschau' })
    expect(within(preview).getByRole('radio', { name: /Zeigen/ })).toBeChecked()
    await user.click(within(preview).getByRole('radio', { name: /Überraschung/ }))
    expect(onSetEveningPreview).toHaveBeenCalledExactlyOnceWith('SURPRISE')
  })

  it('shows the chosen order and preview, and keeps them fixed while the evening runs', () => {
    renderSection({}, { ...lobbyWithPlaylist, order: 'WHEEL', preview: 'SURPRISE' })
    expect(screen.getByRole('radio', { name: /Glücksrad/ })).toBeChecked()
    expect(screen.getByRole('radio', { name: /Überraschung/ })).toBeChecked()
  })

  it('sends the room admin to the settings of one entry', async () => {
    const user = userEvent.setup()
    const onEditEntry = vi.fn()
    renderSection({}, undefined, onEditEntry)

    await user.click(screen.getByRole('button', { name: 'Runde 2 einstellen' }))

    expect(onEditEntry).toHaveBeenCalledExactlyOnceWith(1)
    expect(screen.queryByLabelText('Punkte')).toBeNull()
  })

  it('puts a game dragged from the library at the place where it is dropped', () => {
    const onAddPlaylistEntry = vi.fn()
    renderSection({ onAddPlaylistEntry })

    const first = screen.getAllByRole('listitem')[0]
    const dataTransfer = dragging('application/x-friendsduel-game', 'testRound')
    dropOn(first, dataTransfer, 'upper half')

    expect(onAddPlaylistEntry).toHaveBeenCalledExactlyOnceWith('testRound', 0)
  })

  it('appends a game dropped on the empty evening', () => {
    const onAddPlaylistEntry = vi.fn()
    renderSection({ onAddPlaylistEntry }, { ...lobbyWithPlaylist, playlist: [] })

    const lineUp = screen.getByTestId('evening-line-up')
    const dataTransfer = dragging('application/x-friendsduel-game', 'testRound')
    fireEvent.dragOver(lineUp, { dataTransfer })
    fireEvent.drop(lineUp, { dataTransfer })

    expect(onAddPlaylistEntry).toHaveBeenCalledExactlyOnceWith('testRound', 0)
  })

  it('moves an entry dragged within the evening, and nothing when it lands where it was', () => {
    const onMovePlaylistEntry = vi.fn()
    renderSection({ onMovePlaylistEntry })

    const [first, second] = screen.getAllByRole('listitem')
    dropOn(second, dragging('application/x-friendsduel-entry', '0'), 'lower half')
    expect(onMovePlaylistEntry).toHaveBeenCalledExactlyOnceWith(0, 1)

    onMovePlaylistEntry.mockClear()
    dropOn(first, dragging('application/x-friendsduel-entry', '0'), 'upper half')
    expect(onMovePlaylistEntry).not.toHaveBeenCalled()
  })

  it('shows the room admin every game of a surprise evening openly', () => {
    renderSection({}, { ...lobbyWithPlaylist, preview: 'SURPRISE' })

    expect(screen.getAllByRole('listitem')[0]).toHaveTextContent('1. Testrunde')
  })

  it('shows a face-down card for a game kept hidden', () => {
    renderSection(
      {},
      {
        ...lobbyWithPlaylist,
        phase: 'ROUND_BREAK',
        preview: 'SURPRISE',
        advance: 'AUTOMATIC',
        choice: ADMIN_CHOOSES,
        ratings: NOT_RATED,
        rating: null,
        vote: null,
        playlist: [{ roundType: null, settings: null, multiplier: 3, hidden: true }],
      },
    )

    const entry = screen.getByRole('listitem')
    expect(entry).toHaveTextContent('1. Verdecktes Spiel')
    expect(entry).toHaveTextContent('×3')
    expect(entry).not.toHaveTextContent('Testrunde')
  })

  it('only shows the playlist once the evening has started and says that it is fixed', () => {
    renderSection({}, { ...lobbyWithPlaylist, phase: 'ROUND_BREAK' })

    const entries = screen.getAllByRole('listitem')
    expect(entries[0]).toHaveTextContent(/1\. Testrunde.*30 Punkte.*×2/)
    expect(entries[1]).toHaveTextContent(/2\. Testrunde.*10 Punkte.*×1/)
    expect(screen.getByText('Die Playlist steht während des Abends fest.')).toBeInTheDocument()
    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.queryByRole('combobox')).toBeNull()
  })
})

// Entries in jsdom have an empty box at the top, so the upper half lies above it.
function dropOn(
  entry: HTMLElement,
  dataTransfer: ReturnType<typeof dragging>,
  half: 'upper half' | 'lower half',
) {
  const drop = createEvent.drop(entry, { dataTransfer })
  Object.defineProperty(drop, 'clientY', { value: half === 'upper half' ? -1 : 1 })
  fireEvent(entry, drop)
}

function dragging(type: string, data: string) {
  return { types: [type], getData: (asked: string) => (asked === type ? data : '') }
}

function offeredGames() {
  return within(screen.getByRole('group', { name: 'Spiele' }))
    .getAllByRole('article')
    .map((card) => card.getAttribute('aria-label'))
}

function renderSection(
  controls: Partial<ComponentProps<typeof PlaylistSection>['controls']> = {},
  room: RoomView = lobbyWithPlaylist,
  onEditEntry: (position: number) => void = vi.fn(),
) {
  render(sectionWith(controls, room, onEditEntry))
}

function sectionWith(
  controls: Partial<ComponentProps<typeof PlaylistSection>['controls']>,
  room: RoomView,
  onEditEntry: (position: number) => void = vi.fn(),
) {
  return (
    <PlaylistSection
      room={room}
      onEditEntry={onEditEntry}
      controls={{
        onAddPlaylistEntry: vi.fn(),
        onRemovePlaylistEntry: vi.fn(),
        onMovePlaylistEntry: vi.fn(),
        onSetMultiplier: vi.fn(),
        onSetPlaylistEntrySettings: vi.fn(),
        onSetEveningOrder: vi.fn(),
        onSetEveningPreview: vi.fn(),
        onSetGameChoice: vi.fn(),
        ...controls,
      }}
    />
  )
}
