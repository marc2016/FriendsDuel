import { render, screen } from '@testing-library/react'
import { linesOf } from './coverLines'
import { GameCover, motifOf } from './GameCover'

function viewBoxOf(svg: Element) {
  return svg.getAttribute('viewBox')?.split(' ').map(Number) ?? []
}

describe('GameCover', () => {
  it('keeps the aspect ratio of each form', () => {
    const { container } = render(
      <>
        <GameCover roundType="testRound" name="Testrunde" form="portrait" />
        <GameCover roundType="testRound" name="Testrunde" form="card" />
        <GameCover roundType="testRound" name="Testrunde" form="wide" />
      </>,
    )

    const [portrait, card, wide] = [...container.querySelectorAll('svg')].map(viewBoxOf)
    expect(portrait[2] / portrait[3]).toBe(3 / 4)
    expect(card[2] / card[3]).toBe(3 / 4)
    expect(wide[2] / wide[3]).toBe(16 / 9)
  })

  it('letters the name and lets screen readers read it', () => {
    render(<GameCover roundType="surveyBoard" name="Umfragebrett" form="portrait" />)

    const cover = screen.getByRole('img', { name: 'Umfragebrett' })
    expect(cover.querySelector('[data-lettering]')).toHaveAttribute(
      'data-lettering',
      'Umfragebrett',
    )
    expect(cover.querySelector('[data-line]')).toHaveAttribute('data-line', 'UMFRAGEBRETT')
  })

  it('shows the series mark in portrait and wide, but not on a card', () => {
    const { container } = render(
      <>
        <GameCover roundType="testRound" name="Testrunde" form="portrait" />
        <GameCover roundType="testRound" name="Testrunde" form="wide" />
        <GameCover roundType="testRound" name="Testrunde" form="card" />
      </>,
    )

    const marks = [...container.querySelectorAll('svg')].map((svg) =>
      svg.querySelector('[data-series-mark]')?.getAttribute('data-series-mark'),
    )
    expect(marks).toEqual(['FRIENDSDUEL', 'FRIENDSDUEL', undefined])
  })

  it('scales a long name to the width instead of cutting it off', () => {
    const { container } = render(
      <>
        <GameCover roundType="wordRound" name="Stadt, Land, Fluss" form="portrait" />
        <GameCover roundType="wordRound" name="Stadt, Land, Fluss" form="card" />
        <GameCover roundType="wordRound" name="Stadt, Land, Fluss" form="wide" />
      </>,
    )

    for (const svg of container.querySelectorAll('svg')) {
      const lines = [...svg.querySelectorAll('[data-line]')]
      expect(lines.map((line) => line.getAttribute('data-line')).join(' ')).toBe(
        'STADT, LAND, FLUSS',
      )
      const width = viewBoxOf(svg)[2]
      for (const line of lines) {
        expect(Number(line.getAttribute('data-left'))).toBeGreaterThanOrEqual(20)
        expect(Number(line.getAttribute('data-right'))).toBeLessThanOrEqual(width - 20)
      }
    }
  })

  it('breaks a long name into two lines on a card', () => {
    expect(linesOf('STADT, LAND, FLUSS')).toEqual(['STADT,', 'LAND, FLUSS'])
    expect(linesOf('MEHRHEIT GEWINNT')).toEqual(['MEHRHEIT', 'GEWINNT'])
    expect(linesOf('UNDERCOVER')).toEqual(['UNDERCOVER'])
  })

  it('embeds the motif shipped with the web app, without asking a server', () => {
    const { container } = render(
      <GameCover roundType="posterRound" name="Filmplakate" form="wide" />,
    )

    const href = container.querySelector('[data-motif]')?.getAttribute('href') ?? ''
    expect(href).toMatch(/^data:image\/svg\+xml/)
    expect(href).toBe(motifOf('posterRound', 'wide'))
  })

  it('shows the frame and the name when a motif is missing', () => {
    render(<GameCover roundType="unknownRound" name="Neues Spiel" form="card" />)

    const cover = screen.getByRole('img', { name: 'Neues Spiel' })
    expect(cover.querySelector('[data-motif]')).toBeNull()
    expect(cover.querySelector('[data-line]')).toHaveAttribute('data-line', 'NEUES')
  })

  it('hides a decorative cover from screen readers', () => {
    const { container } = render(
      <GameCover roundType="testRound" name="Testrunde" form="card" decorative />,
    )

    expect(screen.queryByRole('img')).toBeNull()
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('takes its colours from look-independent variables', () => {
    const { container } = render(<GameCover roundType="testRound" name="Testrunde" form="card" />)

    const fills = [...container.querySelectorAll('[fill]')]
      .map((element) => element.getAttribute('fill'))
      .filter((fill) => fill !== null)
    expect(fills.every((fill) => fill.startsWith('var(--cover-'))).toBe(true)
  })
})
