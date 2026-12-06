import { render, screen } from '@testing-library/react'
import { ComicPopBackdrop } from '@/looks/ComicPopBackdrop'

test('lays a burst of rays over halftone dots on the yellow ground', () => {
  render(<ComicPopBackdrop />)

  const layers = [...screen.getByTestId('look-backdrop').children]
  expect(layers.map((layer) => layer.getAttribute('data-testid'))).toEqual([
    'halftone',
    'ray-burst',
  ])
})

function animationsOf(element: HTMLElement) {
  return [...element.classList].filter((name) => name.includes('animate-'))
}

test('lets the rays turn only when asked to and only while animations are on', () => {
  const { rerender } = render(<ComicPopBackdrop />)
  expect(animationsOf(screen.getByTestId('ray-burst'))).toEqual([])

  rerender(<ComicPopBackdrop sweeping />)

  expect(animationsOf(screen.getByTestId('ray-burst'))).toEqual(['motion-safe:animate-ray-turn'])
})
