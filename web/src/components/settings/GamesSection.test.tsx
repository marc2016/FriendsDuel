import { ADMIN_CHOOSES, NOT_RATED } from '@/test/rooms'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import type { RoomView } from '@/generated/messages'
import { GamesSection, SAVE_DELAY_MS } from './GamesSection'

const TEST_ROUND = {
  botsCanPlay: false,
  thinkingBotsCanPlay: false,
  id: 'testRound',
  name: 'Testrunde',
  defaultSettings: { points: 10 },
  settingsChoices: null,
  offered: true,
  notOfferedReason: null,
  description: 'Eine Runde für die Tests.',
  steps: ['Erster Schritt.', 'Zweiter Schritt.', 'Dritter Schritt.'],
  lineup: 'EVERYONE' as const,
  level: 'BEGINNER' as const,
  minutes: 5,
}

const lobby: RoomView = {
  type: 'roomView',
  code: 'K7QM',
  phase: 'LOBBY',
  serverTime: 0,
  maxPlayers: 12,
  watched: false,
  directors: [],
  look: 'pixel',
  order: 'FIXED',
  preview: 'SHOWN',
  advance: 'AUTOMATIC',
  choice: ADMIN_CHOOSES,
  ratings: NOT_RATED,
  rating: null,
  vote: null,
  match: null,
  roundTypes: [TEST_ROUND],
  playlist: [
    { roundType: 'testRound', settings: { points: 10 }, multiplier: 1, hidden: false },
    { roundType: 'testRound', settings: { points: 20 }, multiplier: 2, hidden: false },
  ],
  teams: [],
}

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

function renderSection(room: RoomView = lobby, round = 0) {
  const onSave = vi.fn()
  const onShowRound = vi.fn()
  const view = render(
    <GamesSection
      room={room}
      controls={{ onSetPlaylistEntrySettings: onSave, onSetRatingSettings: vi.fn() }}
      round={round}
      onShowRound={onShowRound}
    />,
  )
  return { onSave, onShowRound, view }
}

describe('GamesSection', () => {
  it('shows the chosen round with its number, name and description, and offers every round', () => {
    const { onShowRound } = renderSection(lobby, 1)

    const round = screen.getByRole('region', { name: 'Runde 2' })
    expect(round).toHaveTextContent('Runde 2 von 2')
    expect(round).toHaveTextContent('Testrunde')
    expect(round).toHaveTextContent('Eine Runde für die Tests.')
    expect(within(round).getByLabelText('Punkte')).toHaveValue(20)
    const rounds = screen.getByRole('group', { name: 'Runden' })
    expect(within(rounds).getByRole('button', { name: 'Runde 2: Testrunde' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    fireEvent.click(within(rounds).getByRole('button', { name: 'Runde 1: Testrunde' }))
    expect(onShowRound).toHaveBeenCalledExactlyOnceWith(0)
  })

  it('saves a change by itself a moment after the last one, without a button', () => {
    const { onSave } = renderSection()
    const points = screen.getByLabelText('Punkte')

    fireEvent.change(points, { target: { value: '3' } })
    fireEvent.change(points, { target: { value: '35' } })
    act(() => vi.advanceTimersByTime(SAVE_DELAY_MS - 1))
    expect(onSave).not.toHaveBeenCalled()
    act(() => vi.advanceTimersByTime(1))

    expect(onSave).toHaveBeenCalledExactlyOnceWith(0, { points: 35 })
    expect(screen.getByRole('status')).toHaveTextContent('✓ Gespeichert')
    expect(screen.queryByRole('button', { name: /übernehmen/i })).toBeNull()
  })

  it('does not save an empty field', () => {
    const { onSave } = renderSection()

    fireEvent.change(screen.getByLabelText('Punkte'), { target: { value: '' } })
    act(() => vi.advanceTimersByTime(SAVE_DELAY_MS * 2))

    expect(onSave).not.toHaveBeenCalled()
  })

  it('sends a change still waiting when the section goes away', () => {
    const { onSave, view } = renderSection()

    fireEvent.change(screen.getByLabelText('Punkte'), { target: { value: '42' } })
    view.unmount()

    expect(onSave).toHaveBeenCalledExactlyOnceWith(0, { points: 42 })
  })

  it('takes settings that arrive from the room while nothing waits to be saved', () => {
    const { view } = renderSection()
    const changed = {
      ...lobby,
      playlist: [{ ...lobby.playlist[0], settings: { points: 77 } }, lobby.playlist[1]],
    }

    view.rerender(
      <GamesSection
        room={changed}
        controls={{ onSetPlaylistEntrySettings: vi.fn(), onSetRatingSettings: vi.fn() }}
        round={0}
        onShowRound={vi.fn()}
      />,
    )

    expect(screen.getByLabelText('Punkte')).toHaveValue(77)
  })

  it('says that the settings are fixed while the evening runs', () => {
    renderSection({ ...lobby, phase: 'ROUND_BREAK' as RoomView['phase'] })

    expect(screen.getByText('Die Einstellungen stehen während des Abends fest.')).toBeVisible()
    expect(screen.queryByLabelText('Punkte')).toBeNull()
  })

  it('points to the playlist while it has no rounds', () => {
    renderSection({ ...lobby, playlist: [] })

    expect(screen.getByText(/Füge unter „Playlist“ Spiele hinzu/)).toBeVisible()
  })
})
