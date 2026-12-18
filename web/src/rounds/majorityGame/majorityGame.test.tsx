import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type {
  MajorityGameChoices,
  MajorityGameEffectUnion,
  MajorityGameSettings,
} from '@/generated/messages'
import { ROUND_TYPE_BLOCKS, type RoundSettings } from '@/rounds/roundTypes'
import { majorityGame } from './majorityGame'

const defaults: MajorityGameSettings = {
  questions: 5,
  pack: null,
  packName: null,
  secondsToAnswer: 30,
  points: 12,
}

const choices: MajorityGameChoices = {
  packs: [
    { id: 'alltag', name: 'Alltag & Zuhause', hasQuestions: true },
    { id: 'essen-feiern', name: 'Essen, Trinken & Feiern', hasQuestions: true },
  ],
}

function renderSettingsFields(
  settings: MajorityGameSettings = defaults,
  onChange: (settings: RoundSettings) => void = vi.fn(),
) {
  return render(
    <majorityGame.SettingsFields
      settings={settings}
      onChange={onChange}
      idPrefix="entry-0"
      choices={choices}
    />,
  )
}

describe('majorityGame', () => {
  it('is registered among the round types under its id', () => {
    expect(ROUND_TYPE_BLOCKS.majorityGame).toBe(majorityGame)
  })

  it('offers an answer field with the placeholder "Deine Antwort" for at most 40 characters', () => {
    expect(majorityGame.answerField).toEqual({ placeholder: 'Deine Antwort', maxLength: 40 })
  })

  it('describes an entry with the standard settings as 5 questions from all packs, 30 s and 12 points', () => {
    expect(majorityGame.summary(defaults)).toBe('5 Fragen · alle Pakete · 30 s · 12 Punkte')
  })

  it('describes an entry with a pack by the name of that pack', () => {
    expect(
      majorityGame.summary({
        questions: 3,
        pack: 'essen-feiern',
        packName: 'Essen, Trinken & Feiern',
        secondsToAnswer: 45,
        points: 20,
      }),
    ).toBe('3 Fragen · Essen, Trinken & Feiern · 45 s · 20 Punkte')
  })

  it('describes an entry with a single question in the singular', () => {
    expect(majorityGame.summary({ ...defaults, questions: 1 })).toBe(
      '1 Frage · alle Pakete · 30 s · 12 Punkte',
    )
  })

  it('describes an entry with a single point per question in the singular', () => {
    expect(majorityGame.summary({ ...defaults, points: 1 })).toBe(
      '5 Fragen · alle Pakete · 30 s · 1 Punkt',
    )
  })

  it('offers all packs and every pack by its name, starting with all packs', () => {
    renderSettingsFields()

    const pack = screen.getByLabelText('Paket')
    expect(
      within(pack)
        .getAllByRole('option')
        .map((option) => option.textContent),
    ).toEqual(['Alle Pakete', 'Alltag & Zuhause', 'Essen, Trinken & Feiern'])
    expect(pack).toHaveDisplayValue('Alle Pakete')
  })

  it('shows a pack without selectable questions with „(keine Fragen)“ and keeps it chosen', () => {
    render(
      <majorityGame.SettingsFields
        settings={{ ...defaults, pack: 'alltag', packName: 'Alltag & Zuhause' }}
        onChange={vi.fn()}
        idPrefix="entry-0"
        choices={{ packs: [{ id: 'alltag', name: 'Alltag & Zuhause', hasQuestions: false }] }}
      />,
    )

    expect(screen.getByLabelText('Paket')).toHaveDisplayValue('Alltag & Zuhause (keine Fragen)')
  })

  it('passes on the settings with the identifier and the name of the chosen pack', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    renderSettingsFields(defaults, onChange)

    await user.selectOptions(
      screen.getByLabelText('Paket'),
      screen.getByRole('option', { name: 'Essen, Trinken & Feiern' }),
    )

    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      ...defaults,
      pack: 'essen-feiern',
      packName: 'Essen, Trinken & Feiern',
    })
  })

  it('passes on the settings without a pack once all packs are chosen again', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    renderSettingsFields({ ...defaults, pack: 'alltag', packName: 'Alltag & Zuhause' }, onChange)

    await user.selectOptions(
      screen.getByLabelText('Paket'),
      screen.getByRole('option', { name: 'Alle Pakete' }),
    )

    expect(onChange).toHaveBeenCalledExactlyOnceWith(defaults)
  })

  it.each([
    ['Zahl der Fragen', 'questions', 5, 1, 10],
    ['Sekunden zum Antworten', 'secondsToAnswer', 30, 10, 120],
    ['Punkte je Frage', 'points', 12, 1, 100],
  ])(
    'shows „%s“ and passes on the settings with a changed value',
    (label, key, value, min, max) => {
      const onChange = vi.fn()
      renderSettingsFields(defaults, onChange)
      const field = screen.getByLabelText(label)
      expect(field).toHaveValue(value)
      expect(field).toHaveAttribute('min', String(min))
      expect(field).toHaveAttribute('max', String(max))

      fireEvent.change(field, { target: { value: '7' } })

      expect(onChange).toHaveBeenCalledExactlyOnceWith({ ...defaults, [key]: 7 })
    },
  )

  describe('avatarCues', () => {
    const cuesFor = (effect: MajorityGameEffectUnion) => majorityGame.avatarCues?.(effect)

    it('makes the figures of a team sad that got no points in the question', () => {
      expect(
        cuesFor({ type: 'revealed', majority: ['Zzzz Eins'], points: { RED: 12, BLUE: 0 } }),
      ).toEqual([{ mood: 'sad', team: 'BLUE' }])
    })

    it('leaves the faces alone while both teams scored and for answering and merging', () => {
      expect(
        cuesFor({ type: 'revealed', majority: ['Milch'], points: { RED: 8, BLUE: 6 } }),
      ).toEqual([])
      expect(cuesFor({ type: 'answered', player: 'Anna' })).toEqual([])
      expect(cuesFor({ type: 'merged', absorbed: 'Wauwau', into: 'Hund' })).toEqual([])
    })
  })
})
