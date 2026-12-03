import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { GamesSection } from '@/components/settings/GamesSection'
import { RoundSpectatorView } from '@/components/RoundSpectatorView'
import type { PosterRoundSettings, PosterRoundView, RoundView } from '@/generated/messages'
import { posterRound } from './posterRound'

const REVEALING: PosterRoundView = {
  phase: 'revealing',
  posterNumber: 3,
  posterCount: 5,
  imageUrl: '/poster-images/stage-4',
  stage: 4,
  revealMode: 'PIXELS',
  pointsNow: 34,
  solution: null,
}

const RESOLVED: PosterRoundView = {
  ...REVEALING,
  phase: 'resolved',
  imageUrl: '/poster-images/sharp',
  stage: 10,
  pointsNow: 0,
  solution: { title: 'Der Pate', originalTitle: 'The Godfather' },
}

const TMDB_NOTE =
  'Diese Anwendung verwendet die TMDB-API, wird aber von TMDB weder unterstützt noch zertifiziert.'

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

    expect(screen.getByText(TMDB_NOTE)).toBeVisible()
  })

  it('shows the phone the poster at its stage with its number and current value', () => {
    render(<posterRound.PhoneView content={REVEALING} allowedActions={[]} act={vi.fn()} />)

    expect(screen.getByRole('img', { name: 'Plakat 3 von 5' })).toHaveAttribute(
      'src',
      '/poster-images/stage-4',
    )
    expect(screen.getByText('Plakat 3 von 5')).toBeVisible()
    expect(screen.getByText('34 Punkte')).toBeVisible()
  })

  it('keeps showing the previous stage until the next one has loaded, so nothing flickers', () => {
    const { rerender } = render(
      <posterRound.PhoneView content={REVEALING} allowedActions={[]} act={vi.fn()} />,
    )

    rerender(
      <posterRound.PhoneView
        content={view({ stage: 5, imageUrl: '/poster-images/stage-5' })}
        allowedActions={[]}
        act={vi.fn()}
      />,
    )
    const shown = screen.getByRole('img', { name: 'Plakat 3 von 5' })
    expect(shown).toHaveAttribute('src', '/poster-images/stage-4')

    fireEvent.load(document.querySelector('img[src="/poster-images/stage-5"]')!)

    expect(screen.getByRole('img', { name: 'Plakat 3 von 5' })).toHaveAttribute(
      'src',
      '/poster-images/stage-5',
    )
  })

  it('says so when the poster does not load and keeps the round going', () => {
    render(<posterRound.PhoneView content={REVEALING} allowedActions={[]} act={vi.fn()} />)

    fireEvent.error(screen.getByRole('img', { name: 'Plakat 3 von 5' }))

    expect(screen.getByText('Plakat lädt nicht')).toBeVisible()
    expect(screen.getByText('34 Punkte')).toBeVisible()
  })

  it('says so when the next stage of the poster does not load', () => {
    const { rerender } = render(
      <posterRound.PhoneView content={REVEALING} allowedActions={[]} act={vi.fn()} />,
    )
    rerender(
      <posterRound.PhoneView
        content={view({ stage: 5, imageUrl: '/poster-images/stage-5' })}
        allowedActions={[]}
        act={vi.fn()}
      />,
    )

    fireEvent.error(document.querySelector('img[src="/poster-images/stage-5"]')!)

    expect(screen.getByText('Plakat lädt nicht')).toBeVisible()
  })

  it('shows the phone the sharp poster with its German and original title once it is resolved', () => {
    render(<posterRound.PhoneView content={RESOLVED} allowedActions={[]} act={vi.fn()} />)

    expect(screen.getByRole('img', { name: 'Plakat 3 von 5' })).toHaveAttribute(
      'src',
      '/poster-images/sharp',
    )
    expect(screen.getByRole('heading', { name: 'Der Pate' })).toBeVisible()
    expect(screen.getByText('The Godfather')).toBeVisible()
    expect(screen.queryByText(/Punkte/)).toBeNull()
  })

  it('names a title only once when the original title is the same', () => {
    render(
      <posterRound.PhoneView
        content={view({ ...RESOLVED, solution: { title: 'Alien', originalTitle: 'Alien' } })}
        allowedActions={[]}
        act={vi.fn()}
      />,
    )

    expect(screen.getAllByText('Alien')).toHaveLength(1)
  })

  it('names TMDB as the source on the phone of a player during the round', () => {
    render(<posterRound.PhoneView content={REVEALING} allowedActions={[]} act={vi.fn()} />)

    expect(screen.getByText(TMDB_NOTE)).toBeVisible()
  })

  it('shows the screen the poster large with its number, current value and TMDB in the footer', () => {
    render(<posterRound.SpectatorView content={REVEALING} />)

    expect(screen.getByRole('img', { name: 'Plakat 3 von 5' })).toHaveAttribute(
      'src',
      '/poster-images/stage-4',
    )
    expect(screen.getByText('Plakat 3 von 5')).toBeVisible()
    expect(screen.getByText('34 Punkte')).toBeVisible()
    expect(screen.getByText(TMDB_NOTE).closest('footer')).not.toBeNull()
  })

  it('shows the screen the sharp poster with its title once it is resolved', () => {
    render(<posterRound.SpectatorView content={RESOLVED} />)

    expect(screen.getByRole('img', { name: 'Plakat 3 von 5' })).toHaveAttribute(
      'src',
      '/poster-images/sharp',
    )
    expect(screen.getByRole('heading', { name: 'Der Pate' })).toBeVisible()
  })

  it('names TMDB on the screen only while a round of movie posters runs', () => {
    const { rerender } = render(<RoundSpectatorView round={roundOf('posterRound', REVEALING)} />)
    expect(screen.getByText(TMDB_NOTE)).toBeVisible()

    rerender(<RoundSpectatorView round={roundOf('testRound', { firstBuzzer: null })} />)

    expect(screen.queryByText(TMDB_NOTE)).toBeNull()
  })

  it('tells the players on their phones that no movie posters can be loaded right now', () => {
    render(
      <posterRound.PhoneView
        content={view({ phase: 'unavailable' })}
        allowedActions={[]}
        act={vi.fn()}
      />,
    )

    expect(screen.getByText('Gerade können keine Filmplakate geladen werden.')).toBeVisible()
  })

  it('names TMDB as the source on the phone even while no movie posters can be loaded', () => {
    render(
      <posterRound.PhoneView
        content={view({ phase: 'unavailable' })}
        allowedActions={[]}
        act={vi.fn()}
      />,
    )

    expect(screen.getByText(TMDB_NOTE)).toBeVisible()
  })

  it('tells everyone on the screen that no movie posters can be loaded right now', () => {
    render(<posterRound.SpectatorView content={view({ phase: 'unavailable' })} />)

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

function roundOf(roundType: string, content: RoundView['content']): RoundView {
  return {
    number: 1,
    count: 1,
    multiplier: 1,
    roundType,
    timeLimitStart: null,
    deadline: null,
    atTurn: [],
    everyoneAtTurn: false,
    allowedActions: [],
    content,
  }
}

function view(changed: Partial<PosterRoundView>): PosterRoundView {
  return { ...REVEALING, ...changed }
}
