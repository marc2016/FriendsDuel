import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { TimelineView } from '@/generated/messages'
import { onLargeScreen } from '@/test/largeScreen'
import { PICTURE_NAMES } from '@/rounds/timeline/CardPicture'
import { PLACING, REVEALED, STEALING } from '@/rounds/timeline/fixtures'
import { TimelinePhoneView } from '@/rounds/timeline/TimelinePhoneView'
import { TimelineSettingsFields } from '@/rounds/timeline/TimelineSettingsFields'
import { TimelineSpectatorView } from '@/rounds/timeline/TimelineSpectatorView'
import { avatarCues } from '@/rounds/timeline/timeline'
import { gapInWords, resultLine, summary, tipLines, yearText } from '@/rounds/timeline/timelineText'

const SEEDS = import.meta.glob<string>(
  '../../../../server/src/main/resources/db/migration/V*__timeline_catalog_seed.sql',
  { query: '?raw', import: 'default', eager: true },
)

const SETTINGS = {
  cards: 12,
  pack: null,
  packName: null,
  secondsToPlace: 30,
  secondsToSteal: 15,
  points: 10,
  stealPoints: 5,
}

function renderPhone(view: TimelineView, allowed = true) {
  const act = vi.fn()
  render(
    <TimelinePhoneView
      content={view}
      allowedActions={allowed ? ['SUGGEST', 'ANSWER'] : []}
      act={act}
    />,
  )
  return act
}

afterEach(() => vi.unstubAllGlobals())

describe('the words of the timeline', () => {
  it('names years before, soon after and long after the turn of the eras', () => {
    expect(yearText({ year: -2580, about: true })).toBe('um 2580 v. Chr.')
    expect(yearText({ year: 80, about: false })).toBe('80 n. Chr.')
    expect(yearText({ year: 1969, about: false })).toBe('1969')
  })

  it('names a gap by the years around it', () => {
    expect(gapInWords(PLACING.line, 0)).toBe('vor um 1450')
    expect(gapInWords(PLACING.line, 3)).toBe('zwischen 1969 und 1995')
    expect(gapInWords(PLACING.line, 5)).toBe('nach 2007')
  })

  it('tells who is for which gap and who still thinks', () => {
    expect(tipLines(PLACING)).toEqual([
      'Anna: zwischen 1969 und 1995',
      'Ben: zwischen 1995 und 2007',
      'Eva überlegt noch',
    ])
    expect(tipLines({ ...STEALING, tips: [] })).toEqual(['Carla, Dennis und Finn überlegen noch'])
  })

  it('tells who found the gap, stole the card or that nobody did', () => {
    const reveal = REVEALED.reveal!
    expect(resultLine(REVEALED)).toBe('Blau klaut die Karte: +5 Punkte')
    expect(resultLine({ ...REVEALED, reveal: { ...reveal, scorer: 'RED', points: 20 } })).toBe(
      'Rot liegt richtig: +20 Punkte',
    )
    expect(resultLine({ ...REVEALED, reveal: { ...reveal, scorer: null } })).toBe(
      'Niemand hat die richtige Lücke gefunden.',
    )
  })

  it('sums up its settings', () => {
    expect(summary(SETTINGS)).toBe('12 Karten · alle Pakete · 30 s / 15 s · 10 + 5 Punkte')
  })
})

describe('the timeline on the television', () => {
  it('shows the open card without a year, the line and the points of the round', () => {
    render(<TimelineSpectatorView content={PLACING} />)

    expect(within(screen.getByTestId('open-card')).getByText('Jahr: ????')).toBeVisible()
    expect(screen.getAllByTestId('line-card').map((card) => card.textContent)).toEqual([
      'Buchdruckum 1450',
      'Eiffelturm1889',
      'Mondlandung1969',
      'Toy Story1995',
      'Erstes iPhone2007',
    ])
    expect(screen.getByText('Rot ist dran: Wo gehört die Karte hin?')).toBeVisible()
    expect(screen.getByTestId('round-points')).toHaveTextContent('Rot 40 : 30 Blau')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('breaks a long line into two rows that hold every gap once', () => {
    const line = Array.from({ length: 13 }, (_, index) => ({
      ...PLACING.line[0],
      title: `Karte ${index}`,
      year: 1900 + index,
    }))
    render(<TimelineSpectatorView content={{ ...PLACING, line }} />)

    expect(screen.getAllByRole('list')).toHaveLength(2)
    expect(screen.getAllByTestId(/^gap-/).map((gap) => gap.dataset.testid)).toEqual(
      Array.from({ length: 14 }, (_, gap) => `gap-${gap}`),
    )
  })

  it('reveals the year, the sentence and the source', () => {
    render(<TimelineSpectatorView content={REVEALED} />)

    expect(within(screen.getByTestId('open-card')).getByText('1992')).toBeVisible()
    expect(screen.getByText('Der Text lautete „Merry Christmas“.')).toBeVisible()
    expect(screen.getByText('Quelle: Wikipedia: Short Message Service')).toBeVisible()
  })

  it('says so if there were no cards and shows the points at the end', () => {
    const { rerender } = render(
      <TimelineSpectatorView content={{ ...PLACING, cardCount: 0, card: null, line: [] }} />,
    )
    expect(screen.getByText('Der Katalog hatte keine Karten für diese Runde.')).toBeVisible()
    rerender(<TimelineSpectatorView content={{ ...PLACING, phase: 'over' }} />)
    expect(screen.getByText('Rot 40 : 30 Blau')).toBeVisible()
  })
})

describe('the timeline on the own screen', () => {
  it('lets a phone choose a gap and log it in', async () => {
    const act = renderPhone({ ...PLACING, me: 'Ben' })

    expect(screen.getByText('Ben, wo gehört die Karte hin?')).toBeVisible()
    expect(
      screen.getByRole('button', { name: 'zwischen 1995 und 2007 einordnen' }),
    ).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(screen.getByRole('button', { name: 'zwischen 1969 und 1995 einordnen' }))
    expect(act).toHaveBeenCalledWith('SUGGEST', { choice: 3 })
    await userEvent.click(screen.getByRole('button', { name: 'Einloggen' }))
    expect(act).toHaveBeenCalledWith('ANSWER', { choice: 4 })
  })

  it('has nothing to log in without a tip', () => {
    renderPhone({ ...PLACING, me: 'Eva' })

    expect(screen.getByRole('button', { name: 'Einloggen' })).toBeDisabled()
  })

  it('closes the gap that was wrong while the other team steals', () => {
    renderPhone({ ...STEALING, me: 'Dennis' })

    expect(screen.getByText('✗ Hier war es falsch')).toBeVisible()
    expect(
      screen.queryByRole('button', { name: 'zwischen 1995 und 2007 einordnen' }),
    ).not.toBeInTheDocument()
  })

  it('shows the line and the tips to whoever is not at turn, without buttons', () => {
    renderPhone({ ...PLACING, me: 'Carla' }, false)

    expect(screen.getByText('hier: Anna')).toBeVisible()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('tells a player whose tip is logged in', () => {
    renderPhone({ ...PLACING, me: 'Anna' }, false)

    expect(screen.getByText('Dein Tipp ist eingeloggt.')).toBeVisible()
  })

  it('makes the gaps on the wall of a large screen clickable', async () => {
    onLargeScreen()
    const act = renderPhone({ ...PLACING, me: 'Eva' })

    expect(screen.getByText('Klicke auf eine Lücke.')).toBeVisible()
    await userEvent.click(screen.getByRole('button', { name: 'vor um 1450 einordnen' }))
    expect(act).toHaveBeenCalledWith('SUGGEST', { choice: 0 })
  })
})

it('offers only even numbers of cards and names packs without cards', async () => {
  const onChange = vi.fn()
  render(
    <TimelineSettingsFields
      settings={SETTINGS}
      onChange={onChange}
      idPrefix="round"
      choices={{
        packs: [
          { id: 'musik', name: 'Musik', hasCards: true },
          { id: 'sport', name: 'Sport', hasCards: false },
        ],
      }}
    />,
  )

  await userEvent.selectOptions(screen.getByLabelText('Zahl der Karten'), '8')
  expect(onChange).toHaveBeenCalledWith({ ...SETTINGS, cards: 8 })
  expect(screen.getByRole('option', { name: 'Sport (keine Karten)' })).toBeInTheDocument()
  await userEvent.selectOptions(screen.getByLabelText('Paket'), 'Musik')
  expect(onChange).toHaveBeenCalledWith({ ...SETTINGS, pack: 'musik', packName: 'Musik' })
})

it('shocks the team that chose a wrong gap', () => {
  expect(avatarCues({ type: 'misplaced', team: 'RED' })).toEqual([{ mood: 'shocked', team: 'RED' }])
  expect(avatarCues({ type: 'revealed', scorer: 'RED', points: 10 })).toEqual([])
})

it('has a picture for every card of the catalog', () => {
  const icons = Object.values(SEEDS)
    .join()
    .matchAll(/"icon": ?"([^"]+)"/g)
  const used = new Set([...icons].map(([, icon]) => icon))

  expect(used.size).toBeGreaterThan(40)
  expect([...used].filter((icon) => !PICTURE_NAMES.includes(icon))).toEqual([])
})
