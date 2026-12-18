import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type {
  WordRoundChoices,
  WordRoundEffectUnion,
  WordRoundSettings,
} from '@/generated/messages'
import { ROUND_TYPE_BLOCKS, type RoundSettings } from '@/rounds/roundTypes'
import { WordRoundPhoneView } from './WordRoundPhoneView'
import { wordRound } from './wordRound'

const defaults: WordRoundSettings = {
  turns: 3,
  categories: 5,
  pack: null,
  packName: null,
  secondsToWrite: 90,
  secondsToCheck: 40,
}

const choices: WordRoundChoices = {
  packs: [
    { id: 'klassiker', name: 'Klassiker', hasCategories: true },
    { id: 'essen-trinken', name: 'Essen & Trinken', hasCategories: true },
    { id: 'alltag-zuhause', name: 'Alltag & Zuhause', hasCategories: true },
    { id: 'freizeit-kultur', name: 'Freizeit & Kultur', hasCategories: true },
  ],
}

function renderSettingsFields(
  settings: WordRoundSettings = defaults,
  onChange: (settings: RoundSettings) => void = vi.fn(),
) {
  return render(
    <wordRound.SettingsFields
      settings={settings}
      onChange={onChange}
      idPrefix="entry-0"
      choices={choices}
    />,
  )
}

describe('wordRound', () => {
  it('is registered among the round types under its id', () => {
    expect(ROUND_TYPE_BLOCKS.wordRound).toBe(wordRound)
  })

  it('shows the turn and its letter on the main screen', () => {
    render(
      <wordRound.SpectatorView
        content={{
          turnNumber: 2,
          turnCount: 3,
          phase: 'writing',
          letter: 'M',
          categories: ['Stadt', 'Land', 'Fluss'],
          players: [],
          ownSheet: [],
          stoppedBy: null,
          table: [],
          turnPoints: {},
          roundPoints: {},
          ownVotes: [],
          done: [],
        }}
      />,
    )

    expect(screen.getByText('Durchgang 2 von 3')).toBeVisible()
    expect(screen.getByText('M')).toBeVisible()
  })

  it('shows its own phone view on the phones', () => {
    expect(wordRound.PhoneView).toBe(WordRoundPhoneView)
  })

  it('describes an entry with the standard settings as 3 × 5 categories from all packs, 90 s and 40 s to check', () => {
    expect(wordRound.summary(defaults)).toBe('3 × 5 Kategorien · alle Pakete · 90 s · Prüfen 40 s')
  })

  it('describes an entry with a pack by the name of that pack', () => {
    expect(
      wordRound.summary({
        turns: 2,
        categories: 4,
        pack: 'essen-trinken',
        packName: 'Essen & Trinken',
        secondsToWrite: 120,
        secondsToCheck: 60,
      }),
    ).toBe('2 × 4 Kategorien · Essen & Trinken · 120 s · Prüfen 60 s')
  })
  it('offers all packs and each of the 4 packs by its name, starting with all packs', () => {
    renderSettingsFields()

    const pack = screen.getByLabelText('Paket')
    expect(
      within(pack)
        .getAllByRole('option')
        .map((option) => option.textContent),
    ).toEqual([
      'Alle Pakete',
      'Klassiker',
      'Essen & Trinken',
      'Alltag & Zuhause',
      'Freizeit & Kultur',
    ])
    expect(pack).toHaveDisplayValue('Alle Pakete')
  })
  it('shows a pack without selectable categories with „(keine Kategorien)“ and keeps it chosen', () => {
    render(
      <wordRound.SettingsFields
        settings={{ ...defaults, pack: 'alltag-zuhause' }}
        onChange={vi.fn()}
        idPrefix="entry-0"
        choices={{
          packs: [{ id: 'alltag-zuhause', name: 'Alltag & Zuhause', hasCategories: false }],
        }}
      />,
    )

    expect(screen.getByLabelText('Paket')).toHaveDisplayValue('Alltag & Zuhause (keine Kategorien)')
  })
  it('passes on the settings with the chosen pack and its name', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    renderSettingsFields(defaults, onChange)

    await user.selectOptions(
      screen.getByLabelText('Paket'),
      screen.getByRole('option', { name: 'Essen & Trinken' }),
    )

    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      ...defaults,
      pack: 'essen-trinken',
      packName: 'Essen & Trinken',
    })
  })
  it('passes on the settings without a pack and its name once all packs are chosen again', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    renderSettingsFields({ ...defaults, pack: 'klassiker', packName: 'Klassiker' }, onChange)

    await user.selectOptions(
      screen.getByLabelText('Paket'),
      screen.getByRole('option', { name: 'Alle Pakete' }),
    )

    expect(onChange).toHaveBeenCalledExactlyOnceWith(defaults)
  })

  it.each([
    ['Zahl der Durchgänge', 'turns', 3, 1, 5],
    ['Zahl der Kategorien', 'categories', 5, 3, 6],
    ['Sekunden zum Schreiben', 'secondsToWrite', 90, 30, 300],
    ['Sekunden zum Prüfen', 'secondsToCheck', 40, 15, 120],
  ])(
    'shows „%s“ within its bounds and passes on the settings with a changed value',
    (label, key, value, min, max) => {
      const onChange = vi.fn()
      renderSettingsFields(defaults, onChange)
      const field = screen.getByLabelText(label)
      expect(field).toHaveValue(value)
      expect(field).toHaveAttribute('min', String(min))
      expect(field).toHaveAttribute('max', String(max))

      fireEvent.change(field, { target: { value: '4' } })

      expect(onChange).toHaveBeenCalledExactlyOnceWith({ ...defaults, [key]: 4 })
    },
  )

  describe('avatarCues', () => {
    const cuesFor = (effect: WordRoundEffectUnion) => wordRound.avatarCues?.(effect)

    it('startles the figures of both teams when someone stops', () => {
      expect(cuesFor({ type: 'stopped', player: 'Carla' })).toEqual([
        { mood: 'shocked', team: 'RED' },
        { mood: 'shocked', team: 'BLUE' },
      ])
    })

    it('makes the figure of the writer sad whose field does not count', () => {
      expect(cuesFor({ type: 'decided', cell: 9, player: 'Dirk', valid: false })).toEqual([
        { mood: 'sad', player: 'Dirk' },
      ])
    })

    it('leaves the faces alone for a field that counts and for filling, revealing, challenging and scoring', () => {
      expect(cuesFor({ type: 'decided', cell: 9, player: 'Dirk', valid: true })).toEqual([])
      expect(cuesFor({ type: 'filled', player: 'Anna', filled: 3 })).toEqual([])
      expect(cuesFor({ type: 'revealed', letter: 'M' })).toEqual([])
      expect(cuesFor({ type: 'challenged', cell: 9 })).toEqual([])
      expect(cuesFor({ type: 'scored', points: { RED: 10, BLUE: 0 } })).toEqual([])
    })
  })
})
