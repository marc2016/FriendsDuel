import { fireEvent, render, screen } from '@testing-library/react'
import type { EstimationDuelChoices, EstimationDuelSettings } from '@/generated/messages'
import { ROUND_TYPE_BLOCKS } from '@/rounds/roundTypes'
import { estimationDuel } from './estimationDuel'

const defaults: EstimationDuelSettings = {
  questions: 5,
  pack: null,
  packName: null,
  secondsToEstimate: 30,
  points: 10,
  bullseyeBonus: 5,
}

const choices: EstimationDuelChoices = {
  packs: [
    { id: 'deutschland', name: 'Deutschland in Zahlen', hasQuestions: true },
    { id: 'welt-natur', name: 'Welt & Natur', hasQuestions: false },
  ],
}

describe('estimationDuel', () => {
  it('is registered among the round types under its id', () => {
    expect(ROUND_TYPE_BLOCKS.estimationDuel).toBe(estimationDuel)
  })

  it('asks for a number field with the placeholder "Deine Schätzung"', () => {
    expect(estimationDuel.answerField).toEqual({
      placeholder: 'Deine Schätzung',
      maxLength: 13,
      kind: 'number',
    })
  })

  it('describes the standard settings', () => {
    expect(estimationDuel.summary(defaults)).toBe(
      '5 Fragen · alle Pakete · 30 s · 10 Punkte · Bonus 5',
    )
  })

  it('describes 3 questions from Welt & Natur, 45 s, 20 points and no bonus', () => {
    expect(
      estimationDuel.summary({
        questions: 3,
        pack: 'welt-natur',
        packName: 'Welt & Natur',
        secondsToEstimate: 45,
        points: 20,
        bullseyeBonus: 0,
      }),
    ).toBe('3 Fragen · Welt & Natur · 45 s · 20 Punkte · kein Bonus')
  })

  it('offers all packs and every pack of the catalog and reports changed settings', () => {
    const onChange = vi.fn()
    render(
      <estimationDuel.SettingsFields
        settings={defaults}
        onChange={onChange}
        idPrefix="entry-0"
        choices={choices}
      />,
    )

    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
      'Alle Pakete',
      'Deutschland in Zahlen',
      'Welt & Natur (keine Fragen)',
    ])
    fireEvent.change(screen.getByLabelText('Paket'), { target: { value: 'deutschland' } })
    expect(onChange).toHaveBeenLastCalledWith({
      ...defaults,
      pack: 'deutschland',
      packName: 'Deutschland in Zahlen',
    })
    fireEvent.change(screen.getByLabelText('Bonus für einen Volltreffer'), {
      target: { value: '0' },
    })
    expect(onChange).toHaveBeenLastCalledWith({ ...defaults, bullseyeBonus: 0 })
    expect(screen.getByLabelText('Sekunden zum Schätzen')).toHaveValue(30)
  })

  it('makes the figures of a team that did not win a question sad', () => {
    expect(
      estimationDuel.avatarCues!({
        type: 'revealed',
        winners: ['BLUE'],
        bullseyes: [],
        points: { RED: 0, BLUE: 10 },
      }),
    ).toEqual([{ mood: 'sad', team: 'RED' }])
    expect(estimationDuel.avatarCues!({ type: 'estimated', player: 'Anna' })).toEqual([])
  })

  it('reports every changed number and a return to all packs', () => {
    const onChange = vi.fn()
    const chosen = { ...defaults, pack: 'deutschland', packName: 'Deutschland in Zahlen' }
    render(
      <estimationDuel.SettingsFields
        settings={chosen}
        onChange={onChange}
        idPrefix="entry-0"
        choices={choices}
      />,
    )

    const changes: [string, string, Partial<EstimationDuelSettings>][] = [
      ['Zahl der Fragen', '8', { questions: 8 }],
      ['Sekunden zum Schätzen', '90', { secondsToEstimate: 90 }],
      ['Punkte je Frage', '25', { points: 25 }],
    ]
    for (const [label, value, changed] of changes) {
      fireEvent.change(screen.getByLabelText(label), { target: { value } })
      expect(onChange).toHaveBeenLastCalledWith({ ...chosen, ...changed })
    }
    fireEvent.change(screen.getByLabelText('Paket'), { target: { value: '' } })
    expect(onChange).toHaveBeenLastCalledWith({ ...chosen, pack: null, packName: null })
  })
})
