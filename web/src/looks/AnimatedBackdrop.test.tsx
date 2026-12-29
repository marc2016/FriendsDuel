import { render, screen } from '@testing-library/react'
import { AnimatedBackdrop } from '@/looks/AnimatedBackdrop'

test('the stage of Trickfilm is the city at dusk, without any text a screen reader could find', () => {
  render(<AnimatedBackdrop />)

  const backdrop = screen.getByTestId('look-backdrop')
  expect(backdrop).toHaveAttribute('data-backdrop', 'animated')
  expect(backdrop).toHaveAttribute('data-scene', 'skyline')
  expect(backdrop).toHaveAttribute('data-still', 'false')
  expect(backdrop).toHaveAttribute('aria-hidden')
  expect(backdrop).toHaveTextContent('')
  expect(backdrop.querySelectorAll('.soft-skyline-neon')).toHaveLength(2)
})

test('the city stands still behind a running game', () => {
  render(<AnimatedBackdrop still />)

  expect(screen.getByTestId('look-backdrop')).toHaveAttribute('data-still', 'true')
})
