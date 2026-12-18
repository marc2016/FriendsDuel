import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { WhoAmIChoices, WhoAmIEffectUnion, WhoAmISettings } from '@/generated/messages'
import { ROUND_TYPE_BLOCKS, type RoundSettings } from '@/rounds/roundTypes'
import { whoAmI } from './whoAmI'

const defaults: WhoAmISettings = {
  pack: null,
  packName: null,
  questionsPerPlayer: 5,
  secondsPerTurn: 60,
  secondsToVote: 20,
  maxMinutes: 15,
  basePoints: 5,
  pointsPerSpareQuestion: 3,
}

const choices: WhoAmIChoices = {
  packs: [
    { id: 'promis', name: 'Promis & Stars', hasTerms: true },
    { id: 'geschichte', name: 'Köpfe der Geschichte', hasTerms: true },
    { id: 'figuren', name: 'Figuren aus Film, Buch & Märchen', hasTerms: true },
    { id: 'tiere', name: 'Tierreich', hasTerms: true },
    { id: 'dinge', name: 'Dinge des Alltags', hasTerms: true },
  ],
}

function renderSettingsFields(
  settings: WhoAmISettings = defaults,
  onChange: (settings: RoundSettings) => void = vi.fn(),
  offered: WhoAmIChoices = choices,
) {
  return render(
    <whoAmI.SettingsFields
      settings={settings}
      onChange={onChange}
      idPrefix="entry-0"
      choices={offered}
    />,
  )
}

describe('whoAmI', () => {
  it('is registered among the round types under its id', () => {
    expect(ROUND_TYPE_BLOCKS.whoAmI).toBe(whoAmI)
  })

  it('offers an answer field for a typed question of at most 120 characters', () => {
    expect(whoAmI.answerField).toEqual({
      placeholder: 'Deine Frage, z. B. Bin ich ein Mensch?',
      maxLength: 120,
    })
  })

  it('describes an entry with the standard settings by pack, questions, time per turn, longest duration and points', () => {
    expect(whoAmI.summary(defaults)).toBe(
      'alle Pakete · 5 Fragen · 60 s je Zug · max. 15 min · 5 + 3 je übrige Frage',
    )
  })

  it('describes an entry with the pack Tierreich, 8 questions, 90 s per turn, 20 minutes, 10 base points and 2 per spare question', () => {
    expect(
      whoAmI.summary({
        pack: 'tiere',
        packName: 'Tierreich',
        questionsPerPlayer: 8,
        secondsPerTurn: 90,
        secondsToVote: 15,
        maxMinutes: 20,
        basePoints: 10,
        pointsPerSpareQuestion: 2,
      }),
    ).toBe('Tierreich · 8 Fragen · 90 s je Zug · max. 20 min · 10 + 2 je übrige Frage')
  })

  it('offers all packs and each of the 5 packs of the catalog by its name, starting with all packs', () => {
    renderSettingsFields()

    const pack = screen.getByLabelText('Paket')
    expect(
      within(pack)
        .getAllByRole('option')
        .map((option) => option.textContent),
    ).toEqual([
      'Alle Pakete',
      'Promis & Stars',
      'Köpfe der Geschichte',
      'Figuren aus Film, Buch & Märchen',
      'Tierreich',
      'Dinge des Alltags',
    ])
    expect(pack).toHaveDisplayValue('Alle Pakete')
  })

  it('passes on the settings with the chosen pack', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    renderSettingsFields(defaults, onChange)

    await user.selectOptions(
      screen.getByLabelText('Paket'),
      screen.getByRole('option', { name: 'Tierreich' }),
    )

    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      ...defaults,
      pack: 'tiere',
      packName: 'Tierreich',
    })
  })

  it('passes on the settings without a pack once all packs are chosen again', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    renderSettingsFields({ ...defaults, pack: 'tiere', packName: 'Tierreich' }, onChange)

    await user.selectOptions(
      screen.getByLabelText('Paket'),
      screen.getByRole('option', { name: 'Alle Pakete' }),
    )

    expect(onChange).toHaveBeenCalledExactlyOnceWith(defaults)
  })

  it('shows a pack without selectable terms with „(keine Begriffe)“ and keeps it chosen', () => {
    renderSettingsFields({ ...defaults, pack: 'tiere', packName: 'Tierreich' }, vi.fn(), {
      packs: [{ id: 'tiere', name: 'Tierreich', hasTerms: false }],
    })

    expect(screen.getByLabelText('Paket')).toHaveDisplayValue('Tierreich (keine Begriffe)')
  })

  it.each([
    ['Fragen je Spieler', 'questionsPerPlayer', 5, 2, 15],
    ['Sekunden je Zug', 'secondsPerTurn', 60, 20, 180],
    ['Sekunden je Abstimmung', 'secondsToVote', 20, 10, 60],
    ['Höchstdauer (Minuten)', 'maxMinutes', 15, 5, 60],
    ['Grundpunkte', 'basePoints', 5, 0, 50],
    ['Punkte je übrige Frage', 'pointsPerSpareQuestion', 3, 0, 20],
  ])(
    'shows „%s“ within its limits and passes on the settings with a changed value',
    (label, key, value, min, max) => {
      const onChange = vi.fn()
      renderSettingsFields(defaults, onChange)
      const field = screen.getByLabelText(label)
      expect(field).toHaveValue(value)
      expect(field).toHaveAttribute('min', String(min))
      expect(field).toHaveAttribute('max', String(max))

      fireEvent.change(field, { target: { value: '8' } })

      expect(onChange).toHaveBeenCalledExactlyOnceWith({ ...defaults, [key]: 8 })
    },
  )

  describe('avatarCues', () => {
    const cuesFor = (effect: WhoAmIEffectUnion) => whoAmI.avatarCues?.(effect)

    it('startles the figure of the player whose guess missed', () => {
      expect(cuesFor({ type: 'missed', player: 'Anna', guess: 'Olaf Scholz', out: false })).toEqual(
        [{ mood: 'shocked', player: 'Anna' }],
      )
    })

    it('leaves the faces alone for asking, voting, answers, right guesses and the reveal', () => {
      const others: WhoAmIEffectUnion[] = [
        { type: 'asked', player: 'Anna', kind: 'TYPED_QUESTION', text: 'Bin ich ein Mensch?' },
        { type: 'voted', player: 'Ben' },
        { type: 'answered', player: 'Anna', answer: 'NO' },
        { type: 'guessed', player: 'Anna', term: 'Angela Merkel', points: 14 },
        { type: 'revealed' },
      ]
      expect(others.map(cuesFor)).toEqual([[], [], [], [], []])
    })
  })
})
