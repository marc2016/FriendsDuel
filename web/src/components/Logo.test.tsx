import { render, screen, within } from '@testing-library/react'
import { Logo } from './Logo'

describe('Logo', () => {
  it('shows the full crest with the VS medal, three stars and the FRIENDSDUEL banner', () => {
    render(<Logo />)

    const crest = screen.getByRole('img', { name: 'FriendsDuel' })
    expect(within(crest).getByTestId('crest-medal')).toBeInTheDocument()
    expect(within(crest).getAllByTestId('crest-star')).toHaveLength(3)
    expect(within(crest).getByTestId('crest-banner')).toBeInTheDocument()
  })

  it('shows the compact crest without the banner', () => {
    render(<Logo shape="compact" />)

    const crest = screen.getByRole('img', { name: 'FriendsDuel' })
    expect(within(crest).getByTestId('crest-medal')).toBeInTheDocument()
    expect(within(crest).getAllByTestId('crest-star')).toHaveLength(3)
    expect(within(crest).queryByTestId('crest-banner')).not.toBeInTheDocument()
  })

  it.each(['full', 'compact'] as const)(
    'draws the %s crest in pixels: only rects on whole cells, nothing round',
    (shape) => {
      render(<Logo shape={shape} />)

      const crest = screen.getByRole('img', { name: 'FriendsDuel' })
      expect(crest.querySelectorAll('path, circle, ellipse, polygon')).toHaveLength(0)
      expect(crest).toHaveAttribute('shape-rendering', 'crispEdges')
      const rects = [...crest.querySelectorAll('rect')]
      expect(rects.length).toBeGreaterThan(0)
      for (const rect of rects) {
        for (const side of ['x', 'y', 'width', 'height']) {
          expect(Number.isInteger(Number(rect.getAttribute(side)))).toBe(true)
        }
      }
    },
  )

  it('takes every tone from the look', () => {
    render(<Logo />)

    const tones = [
      ...screen.getByRole('img', { name: 'FriendsDuel' }).querySelectorAll('rect'),
    ].map((rect) => rect.getAttribute('fill'))
    for (const tone of new Set(tones)) {
      expect(tone).toMatch(/var\(--/)
    }
  })

  it('lays a hard shadow behind the crest', () => {
    render(<Logo />)

    const shadow = screen.getByTestId('crest-shadow')
    expect(shadow).toHaveAttribute('transform', 'translate(2 2)')
    expect(shadow.querySelectorAll('rect').length).toBeGreaterThan(0)
  })
})
