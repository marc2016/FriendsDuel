import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { BluffGameSettings } from '@/generated/messages'
import { avatarCues, summary } from './bluffGame'
import { BluffGameSettingsFields } from './BluffGameSettingsFields'

const DEFAULTS: BluffGameSettings = {
  questions: 5,
  pack: null,
  packName: null,
  secondsToBluff: 60,
  secondsToVote: 30,
  pointsForTruth: 10,
  pointsPerFooled: 5,
}

describe('bluffGame', () => {
  it('summarises the settings', () => {
    expect(summary(DEFAULTS)).toBe('5 Fragen · alle Pakete · 60 s / 30 s · 10 + 5 Punkte')
    expect(summary({ ...DEFAULTS, questions: 1, pack: 'natur', packName: 'Tiere' })).toBe(
      '1 Frage · Tiere · 60 s / 30 s · 10 + 5 Punkte',
    )
  })

  it('lets the fooled players start and a team without points look sad', () => {
    expect(
      avatarCues({ type: 'authorsShown', fooledBy: { Anna: ['Carla', 'Dirk'], Ben: ['Dirk'] } }),
    ).toEqual([
      { mood: 'shocked', player: 'Carla' },
      { mood: 'shocked', player: 'Dirk' },
    ])
    expect(avatarCues({ type: 'truthShown', points: { RED: 0, BLUE: 10 } })).toEqual([
      { mood: 'sad', team: 'RED' },
    ])
    expect(avatarCues({ type: 'bluffed', player: 'Anna' })).toEqual([])
  })

  it('offers every pack, says when the round is most fun and changes the settings', async () => {
    const onChange = vi.fn()
    render(
      <BluffGameSettingsFields
        settings={DEFAULTS}
        onChange={onChange}
        idPrefix="entry"
        choices={{
          packs: [
            { id: 'sprache', name: 'Wörter & Sprache', hasQuestions: true },
            { id: 'natur', name: 'Tiere, Pflanzen & Körper', hasQuestions: false },
          ],
        }}
      />,
    )

    expect(screen.getByText('Am meisten Spaß ab 3 Spielern.')).toBeVisible()
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
      'Alle Pakete',
      'Wörter & Sprache',
      'Tiere, Pflanzen & Körper (keine Fragen)',
    ])
    await userEvent.selectOptions(screen.getByLabelText('Paket'), 'sprache')
    expect(onChange).toHaveBeenCalledWith({
      ...DEFAULTS,
      pack: 'sprache',
      packName: 'Wörter & Sprache',
    })
  })
})
