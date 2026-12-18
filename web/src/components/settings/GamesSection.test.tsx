import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import type { RoomView } from '@/generated/messages'
import type { SettingsFieldsProps } from '@/rounds/roundTypes'
import { ANY_AVATAR } from '@/test/rooms'
import { GamesSection } from './GamesSection'

vi.mock('@/rounds/roundTypes', async (importOriginal) => {
  const original = await importOriginal<typeof import('@/rounds/roundTypes')>()
  return {
    ...original,
    ROUND_TYPE_BLOCKS: {
      ...original.ROUND_TYPE_BLOCKS,
      categoryRound: { summary: () => '', SettingsFields: CategoryFields },
    },
  }
})

function CategoryFields({ idPrefix, choices }: SettingsFieldsProps) {
  return (
    <>
      <label htmlFor={`${idPrefix}-category`}>Kategorie</label>
      <select id={`${idPrefix}-category`}>
        {(choices as { categories: string[] }).categories.map((category) => (
          <option key={category}>{category}</option>
        ))}
      </select>
    </>
  )
}

const roundBreak: RoomView = {
  type: 'roomView',
  code: 'K7QM',
  phase: 'ROUND_BREAK',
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
      description: 'Eine Runde für die Tests, in der zuerst buzzern Punkte bringt.',
      lineup: 'EVERYONE' as const,
      minutes: 5,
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

const lobby: RoomView = { ...roundBreak, phase: 'LOBBY' }

describe('GamesSection', () => {
  it('only shows the settings of every round once the evening has started and says that they are fixed', () => {
    renderSection({ room: roundBreak })

    const rounds = screen.getAllByRole('listitem')
    expect(rounds[0]).toHaveTextContent(/Runde 1 · Testrunde.*30 Punkte/)
    expect(rounds[1]).toHaveTextContent(/Runde 2 · Testrunde.*10 Punkte/)
    expect(
      screen.getByText('Die Einstellungen der Runden stehen während des Abends fest.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('shows a separate form of its round type with its own settings for every round in the lobby', () => {
    const { container } = renderSection({ room: lobby })

    const rounds = screen.getAllByRole('listitem')
    expect(rounds[0]).toHaveTextContent('Runde 1 · Testrunde')
    expect(within(rounds[0]).getByLabelText('Punkte')).toHaveValue(30)
    expect(rounds[1]).toHaveTextContent('Runde 2 · Testrunde')
    expect(within(rounds[1]).getByLabelText('Punkte')).toHaveValue(10)
    const ids = [...container.querySelectorAll('[id]')].map((element) => element.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('applies the changed settings of only the second of two rounds of the same round type', async () => {
    const user = userEvent.setup()
    const onSetPlaylistEntrySettings = vi.fn()
    renderSection({ controls: { onSetPlaylistEntrySettings } })

    const second = screen.getAllByRole('listitem')[1]
    await user.clear(within(second).getByLabelText('Punkte'))
    await user.type(within(second).getByLabelText('Punkte'), '50')
    await user.click(within(second).getByRole('button', { name: 'Runde 2 übernehmen' }))

    expect(onSetPlaylistEntrySettings).toHaveBeenCalledExactlyOnceWith(1, { points: 50 })
    expect(within(screen.getAllByRole('listitem')[0]).getByLabelText('Punkte')).toHaveValue(30)
  })

  it('replaces the draft of a round with its settings once the room shows them changed', async () => {
    const user = userEvent.setup()
    const { rerender } = renderSection()
    const second = () => screen.getAllByRole('listitem')[1]
    await user.clear(within(second()).getByLabelText('Punkte'))
    await user.type(within(second()).getByLabelText('Punkte'), '50')

    rerender(
      <GamesSection
        room={{
          ...lobby,
          playlist: [lobby.playlist[0], { ...lobby.playlist[1], settings: { points: 40 } }],
        }}
        controls={{ onSetPlaylistEntrySettings: vi.fn() }}
      />,
    )

    expect(within(second()).getByLabelText('Punkte')).toHaveValue(40)
  })

  it('keeps the name and settings form of a round whose round type is no longer offered', () => {
    renderSection({
      room: { ...lobby, roundTypes: [{ ...lobby.roundTypes[0], offered: false }] },
    })

    const first = screen.getAllByRole('listitem')[0]
    expect(first).toHaveTextContent('Runde 1 · Testrunde')
    expect(within(first).getByLabelText('Punkte')).toHaveValue(30)
    expect(within(first).getByRole('button', { name: 'Runde 1 übernehmen' })).toBeEnabled()
  })

  it('says that there are no rounds to set up yet while the playlist is empty', () => {
    renderSection({ room: { ...lobby, playlist: [] } })

    expect(screen.getByText('Es gibt noch keine Runden zum Einstellen.')).toBeInTheDocument()
  })

  it('says instead of a form that the round type of a round is not available without its blocks or on the server', () => {
    renderSection({
      room: {
        ...lobby,
        roundTypes: [],
        playlist: [
          { roundType: 'vanishedRound', settings: {}, multiplier: 1 },
          { roundType: 'testRound', settings: { points: 10 }, multiplier: 1 },
        ],
      },
    })

    for (const round of screen.getAllByRole('listitem')) {
      expect(round).toHaveTextContent('Dieser Rundentyp ist nicht verfügbar.')
    }
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('lets the room admin choose exactly among the values the round type offers for its form', () => {
    renderSection({
      room: {
        ...lobby,
        roundTypes: [
          {
            botsCanPlay: false,
            id: 'categoryRound',
            name: 'Kategorierunde',
            defaultSettings: { category: 'Film' },
            settingsChoices: { categories: ['Film', 'Sport'] },
            offered: true,
            notOfferedReason: null,
            description: 'Eine Runde für die Tests, in der zuerst buzzern Punkte bringt.',
            lineup: 'EVERYONE' as const,
            minutes: 5,
          },
        ],
        playlist: [{ roundType: 'categoryRound', settings: { category: 'Film' }, multiplier: 1 }],
      },
    })

    const round = screen.getByRole('listitem')
    expect(round).toHaveTextContent('Runde 1 · Kategorierunde')
    expect(
      within(within(round).getByLabelText('Kategorie'))
        .getAllByRole('option')
        .map((option) => option.textContent),
    ).toEqual(['Film', 'Sport'])
  })

  it('names the button that applies the settings of every round after its round', async () => {
    const user = userEvent.setup()
    const onSetPlaylistEntrySettings = vi.fn()
    renderSection({ controls: { onSetPlaylistEntrySettings } })

    await user.click(screen.getByRole('button', { name: 'Runde 1 übernehmen' }))
    await user.click(screen.getByRole('button', { name: 'Runde 2 übernehmen' }))

    expect(onSetPlaylistEntrySettings.mock.calls).toEqual([
      [0, { points: 30 }],
      [1, { points: 10 }],
    ])
    expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual([
      'Übernehmen',
      'Übernehmen',
    ])
  })

  it('applies the settings of a round when the room admin presses Enter in its form', async () => {
    const user = userEvent.setup()
    const onSetPlaylistEntrySettings = vi.fn()
    renderSection({ controls: { onSetPlaylistEntrySettings } })

    const first = screen.getAllByRole('listitem')[0]
    await user.clear(within(first).getByLabelText('Punkte'))
    await user.type(within(first).getByLabelText('Punkte'), '40{Enter}')

    expect(onSetPlaylistEntrySettings).toHaveBeenCalledExactlyOnceWith(0, { points: 40 })
  })

  it('says instead of a form that the round type of a round is not available when the server offers it but the web has no blocks for it', () => {
    renderSection({
      room: {
        ...lobby,
        roundTypes: [
          {
            botsCanPlay: false,
            id: 'serverOnlyRound',
            name: 'Serverrunde',
            defaultSettings: {},
            settingsChoices: null,
            offered: true,
            notOfferedReason: null,
            description: 'Eine Runde für die Tests, in der zuerst buzzern Punkte bringt.',
            lineup: 'EVERYONE' as const,
            minutes: 5,
          },
        ],
        playlist: [{ roundType: 'serverOnlyRound', settings: {}, multiplier: 1 }],
      },
    })

    expect(screen.getByRole('listitem')).toHaveTextContent(
      'Runde 1 · ServerrundeDieser Rundentyp ist nicht verfügbar.',
    )
    expect(screen.queryByRole('button')).toBeNull()
  })
})

function renderSection(props: Partial<ComponentProps<typeof GamesSection>> = {}) {
  return render(
    <GamesSection room={lobby} controls={{ onSetPlaylistEntrySettings: vi.fn() }} {...props} />,
  )
}
