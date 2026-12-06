import { render, screen } from '@testing-library/react'
import { LOOKS } from '@/looks/looks'

test('the look list names Primetime and holds a stage backdrop for every look', () => {
  expect(Object.values(LOOKS).map(({ id, name }) => [id, name])).toEqual([
    ['primetime', 'Primetime'],
  ])
  for (const { id, Backdrop } of Object.values(LOOKS)) {
    const { unmount } = render(<Backdrop />)
    expect(screen.getByTestId('look-backdrop')).toHaveAttribute('data-backdrop', id)
    unmount()
  }
})
