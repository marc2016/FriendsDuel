import { render, screen } from '@testing-library/react'
import { PixelBackdrop } from '@/looks/PixelBackdrop'
import { paintPixelStage } from '@/looks/pixelStage'

test('the stage of Pixel lies behind the page and lays scanlines over its picture', () => {
  render(<PixelBackdrop />)

  const backdrop = screen.getByTestId('look-backdrop')
  expect(backdrop).toHaveAttribute('data-backdrop', 'pixel')
  expect(backdrop).toHaveAttribute('aria-hidden')
  expect(backdrop).toContainElement(screen.getByTestId('scanlines'))
})

test('the stage of Pixel is painted in whole pixels inside its picture, the same on every screen', () => {
  const paintOnce = () => {
    const pixels: string[] = []
    const paint = {
      fillStyle: '' as string | CanvasGradient | CanvasPattern,
      fillRect(x: number, y: number, width: number, height: number) {
        for (const value of [x, y, width, height]) expect(Number.isInteger(value)).toBe(true)
        pixels.push(`${String(paint.fillStyle)} ${x} ${y} ${width} ${height}`)
      },
    }
    paintPixelStage(paint, 320, 180, 0.66)
    return pixels
  }

  const first = paintOnce()
  expect(first.length).toBeGreaterThan(1000)
  expect(paintOnce()).toEqual(first)
})
