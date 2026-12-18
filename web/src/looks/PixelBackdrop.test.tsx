import { render, screen } from '@testing-library/react'
import { PixelBackdrop } from '@/looks/PixelBackdrop'

vi.mock('@/looks/tvStudio', () => ({
  pixelStagePictures: () => ({
    wide: 'data:image/png;studio-wide',
    tall: 'data:image/png;studio-tall',
  }),
}))

test('the stage of Pixel lies behind the page and lays scanlines over its picture', () => {
  render(<PixelBackdrop />)

  const backdrop = screen.getByTestId('look-backdrop')
  expect(backdrop).toHaveAttribute('data-backdrop', 'pixel')
  expect(backdrop).toHaveAttribute('aria-hidden')
  expect(backdrop).toContainElement(screen.getByTestId('scanlines'))
})

test('the stage of Pixel shows the wide TV studio on wide screens and the tall one on tall screens', () => {
  render(<PixelBackdrop />)

  const backdrop = screen.getByTestId('look-backdrop')
  expect(backdrop.style.getPropertyValue('--pixel-stage-wide')).toBe(
    'url(data:image/png;studio-wide)',
  )
  expect(backdrop.style.getPropertyValue('--pixel-stage-tall')).toBe(
    'url(data:image/png;studio-tall)',
  )
})
