import { render, screen } from '@testing-library/react'
import { PrimetimeBackdrop } from '@/looks/PrimetimeBackdrop'

test('shines two cones of light onto a floor with vanishing lines below a golden horizon', () => {
  render(<PrimetimeBackdrop />)

  expect(screen.getAllByTestId('spotlight')).toHaveLength(2)
  expect(screen.getByTestId('stage-floor')).toBeInTheDocument()
  expect(screen.getByTestId('stage-horizon')).toBeInTheDocument()
})

function animationsOf(element: HTMLElement) {
  return [...element.classList].filter((name) => name.includes('animate-'))
}

test('lets the cones of light sweep only when asked to and only while animations are on', () => {
  const { rerender } = render(<PrimetimeBackdrop />)
  for (const cone of screen.getAllByTestId('spotlight')) {
    expect(animationsOf(cone)).toEqual([])
  }

  rerender(<PrimetimeBackdrop sweeping />)

  for (const cone of screen.getAllByTestId('spotlight')) {
    expect(animationsOf(cone)).toEqual(['motion-safe:animate-spotlight-sweep'])
  }
})
