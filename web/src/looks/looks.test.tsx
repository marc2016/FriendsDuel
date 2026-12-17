import { render, screen } from '@testing-library/react'
import { LOOKS } from '@/looks/looks'

test('the look list names Pixel, Primetime and Comic-Pop and holds a stage backdrop for every look', () => {
  expect(Object.values(LOOKS).map(({ id, name }) => [id, name])).toEqual([
    ['pixel', 'Pixel'],
    ['primetime', 'Primetime'],
    ['comic-pop', 'Comic-Pop'],
  ])
  for (const { id, Backdrop } of Object.values(LOOKS)) {
    const { unmount } = render(<Backdrop />)
    expect(screen.getByTestId('look-backdrop')).toHaveAttribute('data-backdrop', id)
    unmount()
  }
})
