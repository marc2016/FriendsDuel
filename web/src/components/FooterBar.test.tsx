import { act, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { FooterBar, FooterInvitation } from './FooterBar'

afterEach(() => {
  vi.useRealTimers()
})

describe('FooterBar', () => {
  it('shows nothing when it has nothing to hold', () => {
    render(<FooterBar />)

    expect(screen.queryByTestId('footer-bar')).not.toBeInTheDocument()
  })

  it('holds the controls at its start and the invitation to the room at its end', () => {
    render(<FooterBar start={<button>Anhalten</button>} end={<FooterInvitation code="XBPZ8" />} />)

    const bar = screen.getByTestId('footer-bar')
    expect(bar).toContainElement(screen.getByRole('button', { name: 'Anhalten' }))
    expect(screen.getByRole('region', { name: 'Mitspieler einladen' })).toHaveTextContent(
      /Mitspieler einladen.*\/r\/XBPZ8.*XBPZ8/,
    )
  })

  it('steps aside while a field has the focus and comes back a moment after it lost it', () => {
    vi.useFakeTimers()
    render(
      <>
        <input aria-label="Antwort" />
        <FooterBar start={<button>Anhalten</button>} />
      </>,
    )
    const bar = screen.getByTestId('footer-bar')

    act(() => screen.getByRole('textbox', { name: 'Antwort' }).focus())
    expect(bar).toHaveClass('footer-bar-typing')

    act(() => screen.getByRole('button', { name: 'Anhalten' }).focus())
    expect(bar).toHaveClass('footer-bar-typing')
    act(() => vi.advanceTimersByTime(500))
    expect(bar).not.toHaveClass('footer-bar-typing')
  })
})
