import { fireEvent, render, screen } from '@testing-library/react'
import type { PictureWhispersChoices, PictureWhispersSettings } from '@/generated/messages'
import { chainIn, drawing } from '@/rounds/pictureWhispers/fixtures'
import { pictureWhispers, summary } from '@/rounds/pictureWhispers/pictureWhispers'
import { PictureWhispersSettingsFields } from '@/rounds/pictureWhispers/PictureWhispersSettingsFields'

const SETTINGS: PictureWhispersSettings = {
  pack: null,
  packName: null,
  secondsToDraw: 60,
  secondsToDescribe: 30,
  pointsPerVote: 1,
}

const CHOICES: PictureWhispersChoices = {
  packs: [
    { id: 'tiere', name: 'Tiere', hasSentences: true },
    { id: 'alltag', name: 'Alltag', hasSentences: false },
  ],
}

describe('picture whispers', () => {
  it('sums up the settings in the playlist', () => {
    expect(summary(SETTINGS)).toBe(
      'alle Pakete · 60 s zeichnen · 30 s beschreiben · 1 Punkt je Stimme',
    )
    expect(summary({ ...SETTINGS, pack: 'tiere', packName: 'Tiere', pointsPerVote: 3 })).toBe(
      'Tiere · 60 s zeichnen · 30 s beschreiben · 3 Punkte je Stimme',
    )
  })

  it('says in the settings that it takes four players', () => {
    render(
      <PictureWhispersSettingsFields
        settings={SETTINGS}
        onChange={vi.fn()}
        idPrefix="entry-1"
        choices={CHOICES}
      />,
    )

    expect(screen.getByText('Geht ab 4 Spielern.')).toBeInTheDocument()
  })

  it('offers every pack with a note where there are no sentences, and reports the choice', () => {
    const onChange = vi.fn()
    render(
      <PictureWhispersSettingsFields
        settings={SETTINGS}
        onChange={onChange}
        idPrefix="entry-1"
        choices={CHOICES}
      />,
    )

    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
      'Alle Pakete',
      'Tiere',
      'Alltag (keine Sätze)',
    ])
    fireEvent.change(screen.getByLabelText('Paket'), { target: { value: 'tiere' } })

    expect(onChange).toHaveBeenCalledWith({ ...SETTINGS, pack: 'tiere', packName: 'Tiere' })
  })

  it.each([
    ['Sekunden zum Zeichnen', 'secondsToDraw', '30', '120'],
    ['Sekunden zum Beschreiben', 'secondsToDescribe', '15', '90'],
    ['Punkte je Stimme', 'pointsPerVote', '1', '10'],
  ])('sets %s within its limits', (label, key, min, max) => {
    const onChange = vi.fn()
    render(
      <PictureWhispersSettingsFields
        settings={SETTINGS}
        onChange={onChange}
        idPrefix="entry-1"
        choices={CHOICES}
      />,
    )
    const field = screen.getByLabelText(label)
    expect(field).toHaveAttribute('min', min)
    expect(field).toHaveAttribute('max', max)

    fireEvent.change(field, { target: { value: max } })

    expect(onChange).toHaveBeenCalledWith({ ...SETTINGS, [key]: Number(max) })
  })

  it('lights the lamps of who is done, chooses no other answer field and tells the pass', () => {
    const { taskPanel } = pictureWhispers
    const view = { ...drawing(), done: ['Carla'] }

    expect(taskPanel?.finished?.(view)).toEqual({
      Anna: false,
      Ben: false,
      Eva: false,
      Carla: true,
      Dennis: false,
      Finn: false,
    })
    expect(taskPanel?.finished?.({ ...view, phase: 'OVER' })).toBeNull()
    expect(taskPanel?.progress?.(view)).toBe('Durchgang 1 von 4')
    expect(taskPanel?.ownAnswerField?.(view)).toBe(true)
    expect(taskPanel?.camera).toBe('close')
  })

  it('tells the number of the chain and lights the lamps again for the vote', () => {
    const { taskPanel } = pictureWhispers

    expect(taskPanel?.progress?.(chainIn('SHOWING'))).toBe('Kette 1 von 6')
    expect(taskPanel?.finished?.({ ...chainIn('VOTING'), done: ['Eva'] })).toMatchObject({
      Eva: true,
      Finn: false,
    })
    expect(taskPanel?.finished?.(chainIn('SHOWING'))).toBeNull()
    expect(taskPanel?.finished?.(chainIn('RESULT'))).toBeNull()
  })

  it('plays a short tone for a step that appears and another one for the votes', () => {
    const step = pictureWhispers.sounds?.({ type: 'stepShown', step: 2 })
    const votes = pictureWhispers.sounds?.({ type: 'votesShown', winners: ['Carla'] })

    expect(step).toHaveLength(1)
    expect(votes).toHaveLength(2)
    expect(pictureWhispers.sounds?.({ type: 'votesShown', winners: [] })).toBeUndefined()
  })
})
