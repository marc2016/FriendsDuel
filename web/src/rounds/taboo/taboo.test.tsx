import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { TabooSettings } from '@/generated/messages'
import { avatarCues, summary, taboo } from './taboo'

const DEFAULTS: TabooSettings = {
  turnsPerTeam: 2,
  secondsPerTurn: 60,
  pointsPerTerm: 5,
  explaining: 'SPOKEN',
  pack: null,
  packName: null,
}

describe('taboo', () => {
  it('summarises the default settings', () => {
    expect(summary(DEFAULTS)).toBe('2 Züge je Team · 60 s · 5 Punkte · gesprochen · alle Pakete')
  })

  it('names a chosen pack, typed explaining and singular counts', () => {
    expect(
      summary({
        ...DEFAULTS,
        turnsPerTeam: 1,
        pointsPerTerm: 1,
        explaining: 'TYPED',
        pack: 'profis',
        packName: 'Für Profis: Abstraktes & Redewendungen',
      }),
    ).toBe('1 Zug je Team · 60 s · 1 Punkt · getippt · Für Profis: Abstraktes & Redewendungen')
  })

  it('shocks the explainer on a violation and saddens a team below 0 after its turn', () => {
    expect(
      avatarCues({
        type: 'cardDone',
        team: 'RED',
        explainer: 'Anna',
        term: 'Strand',
        outcome: 'VIOLATION',
        by: 'Carla',
        turnPoints: -5,
      }),
    ).toEqual([{ mood: 'shocked', player: 'Anna' }])
    expect(avatarCues({ type: 'turnOver', team: 'RED', explainer: 'Anna', points: -5 })).toEqual([
      { mood: 'sad', team: 'RED' },
    ])
    expect(avatarCues({ type: 'turnOver', team: 'RED', explainer: 'Anna', points: 5 })).toEqual([])
  })

  it('leaves thinking bots out while hints are spoken', () => {
    expect(taboo.thinkingBotsSitOut?.(DEFAULTS)).toBe(true)
    expect(taboo.thinkingBotsSitOut?.({ ...DEFAULTS, explaining: 'TYPED' })).toBe(false)
  })

  it('offers both ways of explaining and the packs of the catalog', async () => {
    const onChange = vi.fn()
    const { SettingsFields } = taboo
    render(
      <SettingsFields
        settings={DEFAULTS}
        onChange={onChange}
        idPrefix="entry-1"
        choices={{
          packs: [
            { id: 'alltag', name: 'Alltag & Zuhause', hasCards: true },
            { id: 'profis', name: 'Für Profis: Abstraktes & Redewendungen', hasCards: false },
          ],
        }}
      />,
    )

    expect(
      screen.getByRole('option', { name: 'Getippt (online ohne Anruf, mit KI-Bots)' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('option', { name: 'Für Profis: Abstraktes & Redewendungen (keine Karten)' }),
    ).toBeInTheDocument()
    await userEvent.selectOptions(screen.getByLabelText('Paket'), 'alltag')

    expect(onChange).toHaveBeenCalledWith({
      ...DEFAULTS,
      pack: 'alltag',
      packName: 'Alltag & Zuhause',
    })
  })
})
