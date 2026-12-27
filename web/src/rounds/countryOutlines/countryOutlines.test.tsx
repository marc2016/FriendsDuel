import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type {
  CountryOutlinesEffectUnion,
  CountryOutlinesView,
  TeamView,
} from '@/generated/messages'
import { avatarCues, figures, sounds, summary } from '@/rounds/countryOutlines/countryOutlines'
import { CountryOutlinesPhoneView } from '@/rounds/countryOutlines/CountryOutlinesPhoneView'
import { CountryOutlinesSettingsFields } from '@/rounds/countryOutlines/CountryOutlinesSettingsFields'
import { CountryOutlinesSpectatorView } from '@/rounds/countryOutlines/CountryOutlinesSpectatorView'
import { outlineView, REVEALED, SOLUTION } from '@/rounds/countryOutlines/fixtures'
import { cellsOf, drawMap, isRim, MAP_COLUMNS } from '@/rounds/countryOutlines/mapArt'
import { OUTLINE_PALETTE } from '@/looks/outlinePalette'

const SETTINGS = {
  outlines: 8,
  secondsPerHint: 10,
  pack: 'laender-leicht',
  packName: 'Länder: leicht',
}

function phoneOf(self: string, view: CountryOutlinesView) {
  const player = (nickname: string) => ({ nickname, self: nickname === self })
  const teams = [
    { id: 'RED', players: ['Anna', 'Ben'].map(player) },
    { id: 'BLUE', players: ['Carla'].map(player) },
  ] as unknown as TeamView[]
  return render(
    <CountryOutlinesPhoneView content={view} allowedActions={[]} act={vi.fn()} teams={teams} />,
  )
}

describe('the map', () => {
  it('reads a layer from its run lengths', () => {
    const cells = cellsOf('2 3 1 1')

    expect([...cells.slice(0, 8)]).toEqual([0, 0, 1, 1, 1, 0, 1, 0])
    expect(cellsOf(null).includes(1)).toBe(false)
  })

  it('has a rim where the shape ends, but not at the end of the map', () => {
    const wholeMap = cellsOf(`0 ${MAP_COLUMNS * 150}`)
    const firstRow = cellsOf(`0 ${MAP_COLUMNS}`)

    expect(isRim(wholeMap, 0, 0)).toBe(false)
    expect(isRim(firstRow, 5, 0)).toBe(true)
  })

  it('draws sea, neighbours and the place only once the hints are there', () => {
    const coloursWith = (hints: number) => {
      const used = new Set<unknown>()
      const context = {
        fillRect() {
          used.add(this.fillStyle)
        },
        fillStyle: '',
      }
      drawMap(context as unknown as CanvasRenderingContext2D, {
        ...outlineView(hints),
        solved: false,
      })
      return used
    }

    expect(coloursWith(0)).not.toContain(OUTLINE_PALETTE.sea)
    expect(coloursWith(0)).toContain(OUTLINE_PALETTE.edge)
    expect(coloursWith(1)).toContain(OUTLINE_PALETTE.sea)
    expect(coloursWith(1)).toContain(OUTLINE_PALETTE.land)
    expect(coloursWith(1)).not.toContain(OUTLINE_PALETTE.place)
    expect(coloursWith(2)).toContain(OUTLINE_PALETTE.place)
  })
})

describe('the main screen', () => {
  it('asks for the kind of place and lights the current hint', () => {
    render(<CountryOutlinesSpectatorView content={outlineView(1)} />)

    expect(screen.getByRole('heading', { name: 'Welches Land ist das?' })).toBeInTheDocument()
    expect(screen.getByText('Land 3 von 8 · Rot 7 · Blau 4')).toBeInTheDocument()
    expect(screen.getByRole('listitem', { current: 'step' })).toHaveTextContent(
      'Nachbarn und Meer3 Punkte',
    )
  })

  it.each([
    ['GERMAN_STATE', 'Welches Bundesland ist das?', 'Landeshauptstadt'],
    ['US_STATE', 'Welcher US-Staat ist das?', 'Hauptstadt'],
    ['ISLAND', 'Welche Insel ist das?', 'Größter Ort'],
    ['AUSTRIAN_STATE', 'Welches Bundesland in Österreich ist das?', 'Landeshauptstadt'],
    ['SWISS_CANTON', 'Welcher Kanton ist das?', 'Hauptort'],
    ['ITALIAN_REGION', 'Welche Region in Italien ist das?', 'Hauptstadt'],
  ] as const)('has its own words for %s', (kind, question, place) => {
    render(<CountryOutlinesSpectatorView content={outlineView(0, { kind })} />)

    expect(screen.getByRole('heading', { name: question })).toBeInTheDocument()
    expect(screen.getByText(place)).toBeInTheDocument()
  })

  it('shows capital and first letter on the map', () => {
    render(<CountryOutlinesSpectatorView content={outlineView(3)} />)

    expect(screen.getByText('Zagreb')).toBeInTheDocument()
    expect(screen.getByText('Beginnt mit K')).toBeInTheDocument()
  })

  it('leaves the capital without a name while that would give the answer away', () => {
    render(
      <CountryOutlinesSpectatorView
        content={outlineView(2, { place: { name: null, x: 150, y: 20 } })}
      />,
    )

    expect(screen.getByRole('img', { name: /einem Punkt für den Ort/ })).toBeInTheDocument()
  })

  it('names who found it while the other team goes on guessing', () => {
    render(
      <CountryOutlinesSpectatorView
        content={outlineView(1, { solvers: [{ player: 'Ben', team: 'RED', points: 4 }] })}
      />,
    )

    expect(screen.getByRole('heading', { name: 'Ben: +4 für Rot' })).toBeInTheDocument()
    expect(screen.queryByText('Kroatien')).not.toBeInTheDocument()
  })

  it('reveals name, flag, capital, fact and what else was guessed', () => {
    render(<CountryOutlinesSpectatorView content={REVEALED} />)

    expect(screen.getByText('Kroatien')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Flagge' })).toBeInTheDocument()
    expect(screen.getByText('Hauptstadt: Zagreb')).toBeInTheDocument()
    expect(screen.getByText(SOLUTION.fact)).toBeInTheDocument()
    expect(screen.getByText('Auch getippt: Slowenien (Anna)')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Ben: +4 für Rot · Carla: +2 für Blau' }),
    ).toBeInTheDocument()
  })

  it('says when nobody found it, and when the round is over', () => {
    const { rerender } = render(
      <CountryOutlinesSpectatorView content={{ ...REVEALED, solvers: [] }} />,
    )
    expect(screen.getByText('Niemand hat es erkannt.')).toBeInTheDocument()

    rerender(<CountryOutlinesSpectatorView content={outlineView(0, { phase: 'OVER' })} />)
    expect(screen.getByText('Alle Umrisse geraten')).toBeInTheDocument()

    rerender(<CountryOutlinesSpectatorView content={outlineView(0, { phase: 'OVER', count: 0 })} />)
    expect(screen.getByText('Gerade gibt es keine Umrisse zum Raten.')).toBeInTheDocument()
  })
})

describe('the phone', () => {
  it('tells what an answer is worth now', () => {
    phoneOf('Anna', outlineView(1))

    expect(screen.getByText('Land 3 von 8 · Nachbarn und Meer: 3 Punkte')).toBeInTheDocument()
    expect(screen.getByText('Ein Versuch je Hinweis.')).toBeInTheDocument()
  })

  it('tells after a wrong guess when the next one is allowed', () => {
    const { unmount } = phoneOf('Anna', outlineView(1, { tried: ['Anna'], ownWrong: ['Serbien'] }))
    expect(
      screen.getByText('„Serbien“ ist es nicht. Neuer Versuch beim nächsten Hinweis.'),
    ).toBeInTheDocument()
    unmount()

    phoneOf('Anna', outlineView(3, { tried: ['Anna'], ownWrong: ['Serbien', 'Bosnien'] }))
    expect(
      screen.getByText('„Bosnien“ ist es nicht. Das war der letzte Versuch.'),
    ).toBeInTheDocument()
  })

  it('keeps the wrong guesses in sight for the next try', () => {
    phoneOf('Anna', outlineView(2, { ownWrong: ['Serbien', 'Bosnien'] }))

    expect(screen.getByText('Nicht richtig war: „Serbien“, „Bosnien“')).toBeInTheDocument()
  })

  it('shows the solution to the team that found it', () => {
    phoneOf(
      'Anna',
      outlineView(1, {
        solvers: [{ player: 'Ben', team: 'RED', points: 4 }],
        solution: SOLUTION,
      }),
    )

    expect(screen.getByRole('heading', { name: 'Kroatien' })).toBeInTheDocument()
    expect(screen.getByText('Dein Team hat es. Verrate den anderen nichts.')).toBeInTheDocument()
    expect(screen.queryByText(SOLUTION.fact)).not.toBeInTheDocument()
  })
})

describe('the round type', () => {
  it('sums up its settings', () => {
    expect(summary(SETTINGS)).toBe('8 Umrisse · Länder: leicht · 10 s je Hinweis')
    expect(summary({ ...SETTINGS, outlines: 1, pack: null, packName: null })).toBe(
      '1 Umriss · alle Pakete · 10 s je Hinweis',
    )
  })

  it('offers the packs and all of them together', async () => {
    const onChange = vi.fn()
    render(
      <CountryOutlinesSettingsFields
        settings={SETTINGS}
        onChange={onChange}
        idPrefix="test"
        choices={{
          packs: [
            { id: 'laender-leicht', name: 'Länder: leicht', hasOutlines: true },
            { id: 'inseln', name: 'Inseln', hasOutlines: false },
          ],
        }}
      />,
    )

    await userEvent.selectOptions(screen.getByLabelText('Paket'), 'Inseln (keine Umrisse)')
    expect(onChange).toHaveBeenLastCalledWith({ ...SETTINGS, pack: 'inseln', packName: 'Inseln' })
    await userEvent.selectOptions(screen.getByLabelText('Paket'), 'Alle Pakete')
    expect(onChange).toHaveBeenLastCalledWith({ ...SETTINGS, pack: null, packName: null })
  })

  it('writes above the heads who found it and who has used the guess', () => {
    const view = outlineView(1, {
      solvers: [{ player: 'Ben', team: 'RED', points: 4 }],
      tried: ['Carla'],
    })
    const team = (count: number) =>
      Array.from({ length: count }, (_, index) => ({ nickname: `P${index}`, team: 'RED' as const }))

    expect(figures(view, team(2))).toEqual({ Ben: { says: '+4' }, Carla: { says: '✗' } })
    expect(figures(view, team(6))).toBeUndefined()
    expect(figures(outlineView(0, { phase: 'OVER' }), team(2))).toBeUndefined()
  })

  it('lets figures and tones follow the effects', () => {
    const missed: CountryOutlinesEffectUnion = { type: 'missed', player: 'Anna' }
    const solved: CountryOutlinesEffectUnion = {
      type: 'solved',
      player: 'Ben',
      team: 'RED',
      points: 3,
    }
    const hint: CountryOutlinesEffectUnion = { type: 'hintShown', hints: 1 }
    const revealed = (found: boolean): CountryOutlinesEffectUnion => ({
      type: 'revealed',
      solved: found,
    })

    expect(avatarCues(missed)).toEqual([{ mood: 'shocked', player: 'Anna' }])
    expect(avatarCues(solved)).toEqual([])
    expect(avatarCues(revealed(true))).toEqual([])
    expect(avatarCues(revealed(false))).toHaveLength(2)
    expect(sounds(solved)).toHaveLength(3)
    expect(sounds(missed)).toHaveLength(1)
    expect(sounds(hint)).toHaveLength(1)
    expect(sounds(revealed(true))).toBeUndefined()
    expect(sounds(revealed(false))).toHaveLength(1)
  })
})
