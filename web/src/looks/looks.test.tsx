import { render, screen } from '@testing-library/react'
import { LOOKS } from '@/looks/looks'

test('the look list names Pixel, Trickfilm and 3D-Show and holds their stage backdrops', () => {
  expect(Object.values(LOOKS).map(({ id, name }) => [id, name])).toEqual([
    ['pixel', 'Pixel'],
    ['animated', 'Trickfilm'],
    ['show3d', '3D-Show'],
  ])
  for (const { drawnAs, Backdrop } of Object.values(LOOKS)) {
    const { unmount } = render(<Backdrop />)
    expect(screen.getByTestId('look-backdrop')).toHaveAttribute('data-backdrop', drawnAs)
    unmount()
  }
})
