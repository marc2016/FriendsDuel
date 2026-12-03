import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { GamesSection } from '@/components/settings/GamesSection'
import type { PosterRoundSettings, PosterRoundView } from '@/generated/messages'
import { posterRound } from './posterRound'

const DEFAULTS: PosterRoundSettings = {
  posterCount: 5,
  reveal: 'PIXELS',
  secondsUntilSharp: 30,
  help: true,
  helpAfterSeconds: 20,
  helpOptions: 4,
  movies: 'POPULAR',
  decade: null,
  genre: null,
}

describe('posterRound', () => {
  it('sums up an entry with count, way of revealing and choice of movies', () => {
    expect(
      posterRound.summary({ ...DEFAULTS, reveal: 'PIXELS', movies: 'GENRE', genre: 'COMEDY' }),
    ).toBe('5 Plakate · verpixelt · Komödie')
  })

  it('names popular movies or the decade as the choice of movies', () => {
    expect(posterRound.summary(DEFAULTS)).toBe('5 Plakate · verpixelt · populäre Filme')
    expect(
      posterRound.summary({ ...DEFAULTS, reveal: 'TILES', movies: 'DECADE', decade: 1980 }),
    ).toBe('5 Plakate · Kacheln · 1980er')
  })

  it('speaks of a single poster', () => {
    expect(posterRound.summary({ ...DEFAULTS, posterCount: 1 })).toBe(
      '1 Plakat · verpixelt · populäre Filme',
    )
  })

  it('shows every setting of the entry with a German label', () => {
    renderSettings(DEFAULTS)

    expect(screen.getByLabelText('Plakate pro Runde')).toHaveValue(5)
    expect(screen.getByLabelText('Aufdecken')).toHaveDisplayValue('verpixelt')
    expect(screen.getByLabelText('Sekunden bis scharf')).toHaveValue(30)
    expect(screen.getByLabelText('Hilfe mit Titeln')).toBeChecked()
    expect(screen.getByLabelText('Hilfe ab Sekunde')).toHaveValue(20)
    expect(screen.getByLabelText('Titel in der Hilfe')).toHaveValue(4)
    expect(screen.getByLabelText('Filmauswahl')).toHaveDisplayValue('Populäre Filme')
  })

  it('offers the genres with German names once the movies come from a genre', async () => {
    const user = userEvent.setup()
    const onChange = renderSettings({ ...DEFAULTS, movies: 'GENRE' })

    await user.selectOptions(screen.getByLabelText('Genre'), 'Komödie')

    expect(onChange).toHaveBeenLastCalledWith({ ...DEFAULTS, movies: 'GENRE', genre: 'COMEDY' })
    expect(screen.queryByLabelText('Jahrzehnt')).toBeNull()
  })

  it('offers the decades from the 1960s to the 2020s once the movies come from a decade', async () => {
    const user = userEvent.setup()
    const onChange = renderSettings({ ...DEFAULTS, movies: 'DECADE' })

    await user.selectOptions(screen.getByLabelText('Jahrzehnt'), '1980er')

    expect(onChange).toHaveBeenLastCalledWith({ ...DEFAULTS, movies: 'DECADE', decade: 1980 })
    expect(
      screen.getAllByRole('option', { name: /er$/ }).map((option) => option.textContent),
    ).toEqual(['1960er', '1970er', '1980er', '1990er', '2000er', '2010er', '2020er'])
    expect(screen.queryByLabelText('Genre')).toBeNull()
  })

  it('reports a changed way of revealing and switching the help off', async () => {
    const user = userEvent.setup()
    const onChange = renderSettings(DEFAULTS)

    await user.selectOptions(screen.getByLabelText('Aufdecken'), 'Kacheln')
    await user.click(screen.getByLabelText('Hilfe mit Titeln'))

    expect(onChange).toHaveBeenCalledWith({ ...DEFAULTS, reveal: 'TILES' })
    expect(onChange).toHaveBeenCalledWith({ ...DEFAULTS, help: false })
  })

  it('names TMDB as the source of the posters next to the settings', () => {
    renderSettings(DEFAULTS)

    expect(
      screen.getByText(
        'Diese Anwendung verwendet die TMDB-API, wird aber von TMDB weder unterstützt noch zertifiziert.',
      ),
    ).toBeVisible()
  })

  it('tells the players on their phones that no movie posters can be loaded right now', () => {
    render(
      <posterRound.PhoneView
        content={{ phase: 'unavailable', posterCount: 0 } satisfies PosterRoundView}
        allowedActions={[]}
        act={vi.fn()}
      />,
    )

    expect(screen.getByText('Gerade können keine Filmplakate geladen werden.')).toBeVisible()
  })

  it('tells everyone on the screen that no movie posters can be loaded right now', () => {
    render(
      <posterRound.SpectatorView
        content={{ phase: 'unavailable', posterCount: 0 } satisfies PosterRoundView}
      />,
    )

    expect(screen.getByText('Gerade können keine Filmplakate geladen werden.')).toBeVisible()
  })

  it('lets the room admin set up an entry in the games section of the settings menu, next to the TMDB note', () => {
    render(
      <GamesSection
        room={{
          type: 'roomView',
          code: 'K7QM',
          phase: 'LOBBY',
          serverTime: 0,
          maxPlayers: 12,
          match: null,
          roundTypes: [
            {
              id: 'posterRound',
              name: 'Filmplakate',
              defaultSettings: DEFAULTS,
              settingsChoices: null,
            },
          ],
          playlist: [{ roundType: 'posterRound', settings: DEFAULTS, multiplier: 1 }],
          teams: [],
        }}
        controls={{ onSetPlaylistEntrySettings: vi.fn() }}
      />,
    )

    expect(screen.getByText('Runde 1 · Filmplakate')).toBeVisible()
    expect(screen.getByLabelText('Plakate pro Runde')).toHaveValue(5)
    expect(screen.getByText(/weder unterstützt noch zertifiziert/)).toBeVisible()
  })

  it('leaves out the choice of movies while no genre is picked yet', () => {
    expect(posterRound.summary({ ...DEFAULTS, movies: 'GENRE', genre: null })).toBe(
      '5 Plakate · verpixelt',
    )
  })

  it('leaves out the choice of movies while no decade is picked yet', () => {
    expect(posterRound.summary({ ...DEFAULTS, movies: 'DECADE', decade: null })).toBe(
      '5 Plakate · verpixelt',
    )
  })
})

function renderSettings(settings: PosterRoundSettings, onChange = vi.fn()) {
  render(
    <posterRound.SettingsFields
      settings={settings}
      onChange={onChange}
      idPrefix="entry-0"
      choices={null}
    />,
  )
  return onChange
}
