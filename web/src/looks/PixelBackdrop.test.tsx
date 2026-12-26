import { render, screen } from '@testing-library/react'
import { PixelBackdrop } from '@/looks/PixelBackdrop'

test('the stage of Pixel lies behind the page and lays scanlines over the city', () => {
  render(<PixelBackdrop />)

  const backdrop = screen.getByTestId('look-backdrop')
  expect(backdrop).toHaveAttribute('data-backdrop', 'pixel')
  expect(backdrop).toHaveAttribute('data-scene', 'skyline')
  expect(backdrop).toHaveAttribute('aria-hidden')
  expect(backdrop).toContainElement(screen.getByTestId('skyline-canvas'))
  expect(backdrop).toContainElement(screen.getByTestId('scanlines'))
})
