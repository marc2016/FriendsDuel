import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { UndercoverSettings } from '@/generated/messages'
import { avatarCues, summary, undercover } from './undercover'

const DEFAULTS: UndercoverSettings = {
  pairs: 2,
  pack: null,
  packName: null,
  clueRounds: 2,
  secondsPerClue: 30,
  secondsToVote: 45,
  points: 20,
}

describe('undercover', () => {
  it('summarises the default settings', () => {
    expect(summary(DEFAULTS)).toBe(
      '2 Wortpaare · alle Pakete · 2 Hinweisrunden · 30 s je Hinweis · 45 s Abstimmung · 20 Punkte',
    )
  })

  it('names a chosen pack and singular counts', () => {
    expect(
      summary({
        ...DEFAULTS,
        pairs: 1,
        pack: 'essen-trinken',
        packName: 'Essen & Trinken',
        clueRounds: 1,
        points: 1,
      }),
    ).toBe(
      '1 Wortpaar · Essen & Trinken · 1 Hinweisrunde · 30 s je Hinweis · 45 s Abstimmung · 1 Punkt',
    )
  })

  it('shocks the unmasked spy and saddens a team without points', () => {
    expect(avatarCues({ type: 'unmasked', spy: 'Carla' })).toEqual([
      { mood: 'shocked', player: 'Carla' },
    ])
    expect(
      avatarCues({
        type: 'revealed',
        spy: 'Carla',
        spyTeam: 'BLUE',
        unmasked: false,
        guessRight: false,
        points: { RED: 0, BLUE: 20 },
      }),
    ).toEqual([{ mood: 'sad', team: 'RED' }])
    expect(avatarCues({ type: 'voted', player: 'Anna' })).toEqual([])
  })

  it('offers all packs in the settings and keeps the name of a chosen one', async () => {
    const onChange = vi.fn()
    const { SettingsFields } = undercover
    render(
      <SettingsFields
        settings={DEFAULTS}
        onChange={onChange}
        idPrefix="entry-0"
        choices={{
          packs: [
            { id: 'essen-trinken', name: 'Essen & Trinken', hasPairs: true },
            { id: 'knifflig', name: 'Knifflig: feine Unterschiede', hasPairs: false },
          ],
        }}
      />,
    )

    expect(
      screen.getByRole('option', { name: 'Knifflig: feine Unterschiede (keine Paare)' }),
    ).toBeInTheDocument()
    await userEvent.selectOptions(screen.getByLabelText('Paket'), 'essen-trinken')

    expect(onChange).toHaveBeenCalledWith({
      ...DEFAULTS,
      pack: 'essen-trinken',
      packName: 'Essen & Trinken',
    })
  })
})
