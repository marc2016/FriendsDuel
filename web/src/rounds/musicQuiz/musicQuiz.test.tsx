import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { MusicQuizSettings } from '@/generated/messages'
import { avatarCues, musicQuiz } from './musicQuiz'
import { summary } from './texts'

const DEFAULTS: MusicQuizSettings = {
  songs: 5,
  pack: null,
  packName: null,
  difficulty: null,
  answers: 'TITLE',
  sound: 'EVERY_DEVICE',
}

describe('musicQuiz', () => {
  it('summarises the default settings', () => {
    expect(summary(DEFAULTS)).toBe('5 Lieder · alle Pakete · gemischt · nur Titel · Ton überall')
  })

  it('names a chosen pack, a level and one song', () => {
    expect(
      summary({
        ...DEFAULTS,
        songs: 1,
        pack: 'achtziger',
        packName: '80er-Hits',
        difficulty: 'leicht',
        answers: 'TITLE_OR_ARTIST',
        sound: 'MAIN_SCREEN',
      }),
    ).toBe('1 Lied · 80er-Hits · leicht · Titel oder Interpret · Ton am Hauptbildschirm')
  })

  it('shocks a player who answered wrong and saddens both teams when nobody knew the song', () => {
    expect(avatarCues({ type: 'wrongAnswer', player: 'Anna', team: 'RED', text: 'x' })).toEqual([
      { mood: 'shocked', player: 'Anna' },
    ])
    expect(avatarCues({ type: 'unsolved' })).toEqual([
      { mood: 'sad', team: 'RED' },
      { mood: 'sad', team: 'BLUE' },
    ])
    expect(avatarCues({ type: 'buzzed', player: 'Anna' })).toEqual([])
  })

  it('offers the packs and keeps the name of a chosen one', async () => {
    const onChange = vi.fn()
    const { SettingsFields } = musicQuiz
    render(
      <SettingsFields
        settings={DEFAULTS}
        onChange={onChange}
        idPrefix="entry-0"
        choices={{
          packs: [
            { id: 'achtziger', name: '80er-Hits', hasSongs: true },
            { id: 'leer', name: 'Leer', hasSongs: false },
          ],
        }}
      />,
    )

    expect(screen.getByRole('option', { name: 'Leer (keine Lieder)' })).toBeInTheDocument()
    await userEvent.selectOptions(screen.getByLabelText('Paket'), 'achtziger')
    expect(onChange).toHaveBeenLastCalledWith({
      ...DEFAULTS,
      pack: 'achtziger',
      packName: '80er-Hits',
    })

    await userEvent.selectOptions(screen.getByLabelText('Schwierigkeit'), 'schwer')
    expect(onChange).toHaveBeenLastCalledWith({ ...DEFAULTS, difficulty: 'schwer' })
    await userEvent.selectOptions(screen.getByLabelText('Was zählt'), 'TITLE_OR_ARTIST')
    expect(onChange).toHaveBeenLastCalledWith({ ...DEFAULTS, answers: 'TITLE_OR_ARTIST' })
    await userEvent.selectOptions(screen.getByLabelText('Wo der Ton spielt'), 'MAIN_SCREEN')
    expect(onChange).toHaveBeenLastCalledWith({ ...DEFAULTS, sound: 'MAIN_SCREEN' })
  })
})
