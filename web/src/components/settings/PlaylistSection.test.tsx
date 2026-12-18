import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import type { RoomView } from '@/generated/messages'
import { ANY_AVATAR } from '@/test/rooms'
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
  botsCanPlay: false,
}

const lobbyWithPlaylist: RoomView = {
  type: 'roomView',
  code: 'K7QM',
  phase: 'LOBBY',
  serverTime: 0,
  maxPlayers: 12,
  look: 'pixel',
  match: null,
  roundTypes: [
    {
      botsCanPlay: false,
      id: 'testRound',
      name: 'Testrunde',
      defaultSettings: { points: 10 },
      settingsChoices: null,
      offered: true,
      notOfferedReason: null,
    },
  ],
  playlist: [
    { roundType: 'testRound', settings: { points: 30 }, multiplier: 2 },
    { roundType: 'testRound', settings: { points: 10 }, multiplier: 1 },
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
  it('adds a round type to the playlist by asking only for the round type', async () => {
    const user = userEvent.setup()
    const onAddPlaylistEntry = vi.fn()
    renderSection({ onAddPlaylistEntry })

    await user.selectOptions(screen.getByLabelText('Rundentyp'), 'Testrunde')
    await user.click(screen.getByRole('button', { name: 'Zur Playlist hinzufügen' }))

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
    expect(screen.queryByRole('button', { name: 'Zur Playlist hinzufügen' })).toBeNull()
  })

  it('keeps the choice of round type valid when the offered round types change', async () => {
    const user = userEvent.setup()
    const onAddPlaylistEntry = vi.fn()
    const { rerender } = render(
      sectionWith(
        { onAddPlaylistEntry },
        { ...lobbyWithPlaylist, roundTypes: [guessingRound, ...lobbyWithPlaylist.roundTypes] },
      ),
    )
    await user.selectOptions(screen.getByLabelText('Rundentyp'), 'Testrunde')

    rerender(
      sectionWith({ onAddPlaylistEntry }, { ...lobbyWithPlaylist, roundTypes: [guessingRound] }),
    )
    await user.click(screen.getByRole('button', { name: 'Zur Playlist hinzufügen' }))

    expect(screen.getByLabelText('Rundentyp')).toHaveValue('guessingRound')
    expect(onAddPlaylistEntry).toHaveBeenCalledExactlyOnceWith('guessingRound')
  })

  it('jumps to the first offered round type when the chosen one is no longer offered', async () => {
    const user = userEvent.setup()
    const onAddPlaylistEntry = vi.fn()
    const offeredTestRound = lobbyWithPlaylist.roundTypes[0]
    const { rerender } = render(
      sectionWith(
        { onAddPlaylistEntry },
        { ...lobbyWithPlaylist, roundTypes: [guessingRound, offeredTestRound] },
      ),
    )
    await user.selectOptions(screen.getByLabelText('Rundentyp'), 'Testrunde')

    rerender(
      sectionWith(
        { onAddPlaylistEntry },
        {
          ...lobbyWithPlaylist,
          roundTypes: [guessingRound, { ...offeredTestRound, offered: false }],
        },
      ),
    )
    await user.click(screen.getByRole('button', { name: 'Zur Playlist hinzufügen' }))

    expect(screen.getByLabelText('Rundentyp')).toHaveValue('guessingRound')
    expect(onAddPlaylistEntry).toHaveBeenCalledExactlyOnceWith('guessingRound')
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

    const choices = within(screen.getByLabelText('Rundentyp')).getAllByRole('option')
    expect(choices.map((choice) => choice.textContent)).toEqual(['Schätzrunde', 'Testrunde'])
  })

  it('offers only the round types the server offers right now, but keeps the name of an entry of another', () => {
    renderSection(
      {},
      {
        ...lobbyWithPlaylist,
        roundTypes: [guessingRound, { ...lobbyWithPlaylist.roundTypes[0], offered: false }],
      },
    )

    const choices = within(screen.getByLabelText('Rundentyp')).getAllByRole('option')
    expect(choices.map((choice) => choice.textContent)).toEqual(['Schätzrunde'])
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
            id: 'quizRound',
            name: 'Quizrunde',
            defaultSettings: {},
            settingsChoices: null,
            offered: true,
            notOfferedReason: null,
          },
          ...lobbyWithPlaylist.roundTypes,
        ],
      },
    )

    const choices = within(screen.getByLabelText('Rundentyp')).getAllByRole('option')
    expect(choices.map((choice) => choice.textContent)).toEqual(['Testrunde'])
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

function renderSection(
  controls: Partial<ComponentProps<typeof PlaylistSection>['controls']> = {},
  room: RoomView = lobbyWithPlaylist,
) {
  render(sectionWith(controls, room))
}

function sectionWith(
  controls: Partial<ComponentProps<typeof PlaylistSection>['controls']>,
  room: RoomView,
) {
  return (
    <PlaylistSection
      room={room}
      controls={{
        onAddPlaylistEntry: vi.fn(),
        onRemovePlaylistEntry: vi.fn(),
        onMovePlaylistEntry: vi.fn(),
        onSetMultiplier: vi.fn(),
        ...controls,
      }}
    />
  )
}
