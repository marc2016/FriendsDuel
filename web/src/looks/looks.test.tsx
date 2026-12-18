import { render, screen } from '@testing-library/react'
import { LOOKS } from '@/looks/looks'

test('the look list names only Pixel and holds its stage backdrop', () => {
  expect(Object.values(LOOKS).map(({ id, name }) => [id, name])).toEqual([['pixel', 'Pixel']])
  for (const { id, Backdrop } of Object.values(LOOKS)) {
    const { unmount } = render(<Backdrop />)
    expect(screen.getByTestId('look-backdrop')).toHaveAttribute('data-backdrop', id)
    unmount()
  }
})
