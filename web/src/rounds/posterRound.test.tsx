import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { GamesSection } from '@/components/settings/GamesSection'
import { ADMIN_CHOOSES, NOT_RATED, ignoredSettingsControls } from '@/test/rooms'
import { RoundSpectatorView } from '@/components/RoundSpectatorView'
import { ShowMomentsContext, type NumberedShowMoment } from '@/connection/showMoments'
import type {
  PosterRoundEffectUnion,
  PosterRoundSettings,
  PosterRoundView,
  RoundView,
} from '@/generated/messages'
import { posterRound } from './posterRound'

const REVEALING: PosterRoundView = {
  phase: 'revealing',
  posterNumber: 3,
  posterCount: 5,
  imageUrl: '/poster-images/stage-4',
  stage: 4,
  revealMode: 'PIXELS',
  fromTmdb: true,
  pointsNow: 34,
  answering: null,
  answeringTeam: null,
  lockedOut: [],
  wrongTitles: [],
  options: null,
  solution: null,
  scores: {},
}

const RESOLVED: PosterRoundView = {
  ...REVEALING,
  phase: 'resolved',
  imageUrl: '/poster-images/sharp',
  stage: 10,
  pointsNow: 0,
  solution: {
    title: 'Der Pate',
    originalTitle: 'The Godfather',
    solvedBy: null,
    team: null,
    points: 0,
  },
}

const OVER: PosterRoundView = {
  ...REVEALING,
  phase: 'over',
  posterNumber: 0,
  posterCount: 0,
  imageUrl: null,
  stage: 0,
  revealMode: null,
  pointsNow: 0,
  scores: { RED: 60, BLUE: 34 },
}

const HELP = ['Der Pate', 'Alien', 'Titanic', 'Vertigo']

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
  source: 'TMDB',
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
    ).toBe('5 Plakate · Quadrat für Quadrat · 1980er')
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

    await user.selectOptions(screen.getByLabelText('Aufdecken'), 'Quadrat für Quadrat')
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

  it('tells everyone who was right and how many points the team got', () => {
    render(
      <posterRound.PhoneView
        content={view({
          ...RESOLVED,
          solution: { ...RESOLVED.solution!, solvedBy: 'Anna', team: 'RED', points: 34 },
        })}
        allowedActions={[]}
        act={vi.fn()}
      />,
    )

    expect(screen.getByText('Anna lag richtig: 34 Punkte für Rot')).toBeVisible()
  })

  it('shows the screen the points each team has collected in this round so far', () => {
    render(<posterRound.SpectatorView content={view({ scores: { RED: 34 } })} />)

    expect(screen.getByText('Rot 34 · Blau 0')).toBeVisible()
  })

  it('shows the phone the points each team has collected in this round so far', () => {
    render(
      <posterRound.PhoneView
        content={view({ scores: { RED: 50, BLUE: 34 } })}
        allowedActions={[]}
        act={vi.fn()}
      />,
    )

    expect(screen.getByText('Rot 50 · Blau 34')).toBeVisible()
  })

  it('tells everyone when nobody recognised the poster', () => {
    render(<posterRound.SpectatorView content={RESOLVED} />)

    expect(screen.getByText('Niemand hat das Plakat erkannt.')).toBeVisible()
  })

  it('names a title only once when the original title is the same', () => {
    render(
      <posterRound.PhoneView
        content={view({
          ...RESOLVED,
          solution: { ...RESOLVED.solution!, title: 'Alien', originalTitle: 'Alien' },
        })}
        allowedActions={[]}
        act={vi.fn()}
      />,
    )

    expect(screen.getAllByText('Alien')).toHaveLength(1)
  })

  it('shows the phone who is answering', () => {
    render(
      <posterRound.PhoneView
        content={view({ phase: 'answering', answering: 'Anna' })}
        allowedActions={[]}
        act={vi.fn()}
      />,
    )

    expect(screen.getByText('Anna antwortet')).toBeVisible()
  })

  it('shows the phone who typed which wrong title and who is locked out of this poster', () => {
    render(
      <posterRound.PhoneView
        content={view({
          lockedOut: ['Anna', 'Ben'],
          wrongTitles: [{ player: 'Anna', text: 'Titanic' }],
        })}
        allowedActions={[]}
        act={vi.fn()}
      />,
    )

    expect(screen.getByRole('listitem')).toHaveTextContent('Anna: „Titanic“ – falsch')
    expect(screen.getByText('Gesperrt: Anna, Ben')).toBeVisible()
  })

  it('shows every phone the titles of the help, but no buttons to those not answering', () => {
    render(
      <posterRound.PhoneView
        content={view({ options: HELP })}
        allowedActions={['BUZZ']}
        act={vi.fn()}
      />,
    )

    expect(
      within(screen.getByRole('list', { name: 'Hilfe' })).getAllByRole('listitem'),
    ).toHaveLength(4)
    expect(screen.getByText('Vertigo')).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Vertigo' })).toBeNull()
  })

  it('lets the answerer tap a title of the help, which sends it like a typed title', async () => {
    const user = userEvent.setup()
    const act = vi.fn()
    render(
      <posterRound.PhoneView
        content={view({ phase: 'answering', answering: 'Anna', options: HELP })}
        allowedActions={['ANSWER']}
        act={act}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Vertigo' }))

    expect(act).toHaveBeenCalledExactlyOnceWith('ANSWER', { text: 'Vertigo' })
  })

  it('lets the answerer type a title of at most 100 characters into the answer field', () => {
    expect(posterRound.answerField).toEqual({ placeholder: 'Titel eingeben', maxLength: 100 })
  })

  it('lets the name of the answerer pop up once the buzz arrives', () => {
    render(
      <ShowMomentsContext value={[effect({ type: 'buzzed', player: 'Anna' })]}>
        <posterRound.SpectatorView content={view({ phase: 'answering', answering: 'Anna' })} />
      </ShowMomentsContext>,
    )

    expect(screen.getByText('Anna antwortet')).toHaveClass('motion-safe:animate-pop')
  })

  it('lets the newest wrong title pop up once it arrives', () => {
    render(
      <ShowMomentsContext value={[effect({ type: 'wrongTitle', player: 'Ben', text: 'Alien' })]}>
        <posterRound.PhoneView
          content={view({
            lockedOut: ['Anna', 'Ben'],
            wrongTitles: [
              { player: 'Anna', text: 'Titanic' },
              { player: 'Ben', text: 'Alien' },
            ],
          })}
          allowedActions={[]}
          act={vi.fn()}
        />
      </ShowMomentsContext>,
    )

    const [first, newest] = screen.getAllByRole('listitem')
    expect(first).not.toHaveClass('motion-safe:animate-pop')
    expect(newest).toHaveClass('motion-safe:animate-pop')
  })

  it('lets the help pop up on the phone once it appears', () => {
    render(
      <ShowMomentsContext value={[effect({ type: 'helpShown' })]}>
        <posterRound.PhoneView
          content={view({ options: HELP, pointsNow: 5 })}
          allowedActions={[]}
          act={vi.fn()}
        />
      </ShowMomentsContext>,
    )

    expect(screen.getByRole('list', { name: 'Hilfe' })).toHaveClass('motion-safe:animate-pop')
  })

  it('lets the solution pop up on the phone once the right title arrives', () => {
    render(
      <ShowMomentsContext
        value={[
          effect({ type: 'solved', player: 'Anna', team: 'RED', points: 34, title: 'Der Pate' }),
        ]}
      >
        <posterRound.PhoneView content={RESOLVED} allowedActions={[]} act={vi.fn()} />
      </ShowMomentsContext>,
    )

    expect(screen.getByRole('heading', { name: 'Der Pate' }).parentElement).toHaveClass(
      'motion-safe:animate-pop',
    )
  })

  it('lets the solution pop up once the poster is resolved without a right title', () => {
    render(
      <ShowMomentsContext value={[effect({ type: 'unsolved', title: 'Der Pate' })]}>
        <posterRound.PhoneView content={RESOLVED} allowedActions={[]} act={vi.fn()} />
      </ShowMomentsContext>,
    )

    expect(screen.getByRole('heading', { name: 'Der Pate' }).parentElement).toHaveClass(
      'motion-safe:animate-pop',
    )
  })

  it('shows the screen the points of each team once the round is over', () => {
    render(<posterRound.SpectatorView content={OVER} />)

    expect(screen.getByText('Alle Plakate gespielt')).toBeVisible()
    expect(screen.getByText('Rot 60 · Blau 34')).toBeVisible()
    expect(screen.queryByText(/Plakat 0/)).toBeNull()
  })

  it('shows the phone the points of each team once the round is over', () => {
    render(<posterRound.PhoneView content={OVER} allowedActions={[]} act={vi.fn()} />)

    expect(screen.getByText('Alle Plakate gespielt')).toBeVisible()
    expect(screen.getByText('Rot 60 · Blau 34')).toBeVisible()
    expect(screen.queryByText(/Plakat 0/)).toBeNull()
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

  it('names TMDB on the screen in letters that scale with the round view and never get smaller than 16 pixels', () => {
    render(<posterRound.SpectatorView content={REVEALING} />)

    expect(screen.getByText(TMDB_NOTE)).toHaveClass('text-round-source')
  })

  it('shows the screen who is answering, who typed which wrong title and who is locked out', () => {
    render(
      <posterRound.SpectatorView
        content={view({
          phase: 'answering',
          answering: 'Ben',
          lockedOut: ['Anna'],
          wrongTitles: [{ player: 'Anna', text: 'Titanic' }],
        })}
      />,
    )

    expect(screen.getByText('Ben antwortet')).toBeVisible()
    expect(screen.getByRole('listitem')).toHaveTextContent('Anna: „Titanic“ – falsch')
    expect(screen.getByText('Gesperrt: Anna')).toBeVisible()
  })

  it('shows the screen the titles of the help and the lower value', () => {
    render(<posterRound.SpectatorView content={view({ options: HELP, pointsNow: 5 })} />)

    expect(
      within(screen.getByRole('list', { name: 'Hilfe' })).getAllByRole('listitem'),
    ).toHaveLength(4)
    expect(screen.getByText('Der Pate')).toBeVisible()
    expect(screen.getByText('5 Punkte')).toBeVisible()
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
          watched: false,
          directors: [],
          look: 'pixel',
          order: 'FIXED' as const,
          preview: 'SHOWN' as const,
          advance: 'AUTOMATIC' as const,
          choice: ADMIN_CHOOSES,
          ratings: NOT_RATED,
          rating: null,
          vote: null,
          match: null,
          roundTypes: [
            {
              botsCanPlay: false,
              thinkingBotsCanPlay: false,
              id: 'posterRound',
              name: 'Filmplakate',
              defaultSettings: DEFAULTS,
              settingsChoices: { tmdb: true },
              offered: true,
              notOfferedReason: null,
              description: 'Eine Runde für die Tests, in der zuerst buzzern Punkte bringt.',
              steps: ['Erst dies.', 'Dann das.', 'Am Ende Punkte.'],
              lineup: 'EVERYONE' as const,
              level: 'BEGINNER' as const,
              minutes: 5,
            },
          ],
          playlist: [
            { roundType: 'posterRound', settings: DEFAULTS, multiplier: 1, hidden: false },
          ],
          teams: [],
        }}
        controls={ignoredSettingsControls()}
        round={0}
        onShowRound={() => {}}
      />,
    )

    expect(screen.getByRole('region', { name: 'Runde 1' })).toHaveTextContent('Filmplakate')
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

  describe('with our own posters', () => {
    const OWN: PosterRoundSettings = { ...DEFAULTS, reveal: 'TILES', source: 'OWN' }

    it('sums up an entry as posters of our own, revealed square by square', () => {
      expect(posterRound.summary(OWN)).toBe('5 Plakate · Quadrat für Quadrat · eigene Plakate')
    })

    it('neither names TMDB nor offers it while there is no key', () => {
      renderSettings(OWN, vi.fn(), false)

      expect(screen.queryByText(TMDB_NOTE)).toBeNull()
      expect(screen.queryByLabelText('Plakate')).toBeNull()
      expect(screen.getByLabelText('Filmauswahl')).toHaveDisplayValue('Alle Filme')
    })

    it('lets the room admin switch to the posters of TMDB once there is a key', async () => {
      const onChange = renderSettings(OWN)

      await userEvent.selectOptions(screen.getByLabelText('Plakate'), 'Echte Plakate von TMDB')

      expect(onChange).toHaveBeenCalledWith({ ...OWN, source: 'TMDB' })
    })

    it('still lets an entry with posters of TMDB switch to our own after the key is gone', async () => {
      const onChange = renderSettings(DEFAULTS, vi.fn(), false)

      await userEvent.selectOptions(screen.getByLabelText('Plakate'), 'Eigene Pixel-Plakate')

      expect(onChange).toHaveBeenCalledWith({ ...DEFAULTS, source: 'OWN' })
    })

    it('offers no war movies, since none of our posters shows one', () => {
      renderSettings({ ...OWN, movies: 'GENRE', genre: 'COMEDY' })

      expect(screen.getByRole('option', { name: 'Western' })).toBeInTheDocument()
      expect(screen.queryByRole('option', { name: 'Kriegsfilm' })).toBeNull()
    })

    it('forgets the war movies of an entry that switches to our own posters', async () => {
      const war: PosterRoundSettings = { ...DEFAULTS, movies: 'GENRE', genre: 'WAR' }
      const onChange = renderSettings(war)

      await userEvent.selectOptions(screen.getByLabelText('Plakate'), 'Eigene Pixel-Plakate')

      expect(onChange).toHaveBeenCalledWith({ ...war, source: 'OWN', genre: null })
    })

    it('names TMDB neither on the phone nor on the screen', () => {
      const own = view({ fromTmdb: false })
      render(<posterRound.PhoneView content={own} allowedActions={[]} act={vi.fn()} />)
      render(<posterRound.SpectatorView content={own} />)

      expect(screen.queryByText(TMDB_NOTE)).toBeNull()
    })
  })

  describe('avatarCues', () => {
    const cuesFor = (effect: PosterRoundEffectUnion) => posterRound.avatarCues?.(effect)

    it('shocks the figure of the player who guessed a wrong title', () => {
      expect(cuesFor({ type: 'wrongTitle', player: 'Anna', text: 'Der Pate 2' })).toEqual([
        { mood: 'shocked', player: 'Anna' },
      ])
    })

    it('makes the figures of both teams sad when nobody recognised the poster', () => {
      expect(cuesFor({ type: 'unsolved', title: 'Der Pate' })).toEqual([
        { mood: 'sad', team: 'RED' },
        { mood: 'sad', team: 'BLUE' },
      ])
    })

    it('leaves the faces alone for the other effects of the poster', () => {
      expect(cuesFor({ type: 'buzzed', player: 'Anna' })).toEqual([])
      expect(cuesFor({ type: 'helpShown' })).toEqual([])
      expect(
        cuesFor({ type: 'solved', player: 'Anna', team: 'RED', points: 34, title: 'Der Pate' }),
      ).toEqual([])
    })
  })
})

function renderSettings(settings: PosterRoundSettings, onChange = vi.fn(), tmdb = true) {
  render(
    <posterRound.SettingsFields
      settings={settings}
      onChange={onChange}
      idPrefix="entry-0"
      choices={{ tmdb }}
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
    signalAt: null,
    atTurn: [],
    everyoneAtTurn: false,
    allowedActions: [],
    content,
  }
}

function effect(content: PosterRoundEffectUnion): NumberedShowMoment {
  return { id: 1, moment: { type: 'roundEffect', roundType: 'posterRound', effect: content } }
}

function view(changed: Partial<PosterRoundView>): PosterRoundView {
  return { ...REVEALING, ...changed }
}
