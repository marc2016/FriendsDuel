import { render, screen } from '@testing-library/react'
import type { Avatar } from '@/generated/messages'
import { LookOfTheScreen } from '@/looks/LookOfTheScreen'
import { AvatarFigure } from './AvatarFigure'
import { pixelFigure } from './pixel/pixelFigure'
import { mainFillOf, softKindOf, withoutOutline } from './SoftFigure'

const LEA: Avatar = {
  build: 'MEDIUM',
  skin: 'TAN',
  hair: 'LONG',
  hairColour: 'BLOND',
  top: 'STRIPES',
  topColour: 'BLUE',
  extras: ['GLASSES', 'FRECKLES'],
}

test('body parts melt into soft shapes, eyes, mouth, glasses, freckles and patterns stay sharp dots, the floor shadow becomes a soft ellipse', () => {
  expect(softKindOf('avatar-head')).toBe('body')
  expect(softKindOf('avatar-hair')).toBe('body')
  expect(softKindOf('avatar-arm')).toBe('body')
  expect(softKindOf('host-suit')).toBe('body')
  expect(softKindOf('avatar-face')).toBe('detail')
  expect(softKindOf('host-mouth')).toBe('detail')
  expect(softKindOf('avatar-top')).toBe('detail')
  expect(softKindOf('avatar-extra-GLASSES')).toBe('detail')
  expect(softKindOf('avatar-extra-BEARD')).toBe('body')
  expect(softKindOf('avatar-shadow')).toBe('shadow')
})

test('a body part loses its dark outline to its own main colour and keeps its size', () => {
  const runs = [
    { x: 0, y: 0, width: 4, height: 1, fill: 'var(--figure-outline)' },
    { x: 0, y: 1, width: 4, height: 3, fill: '#c98b5e' },
    { x: 3, y: 1, width: 1, height: 3, fill: '#a07050' },
  ]

  expect(mainFillOf(runs)).toBe('#c98b5e')
  expect(withoutOutline(runs)).toEqual([
    { x: 0, y: 0, width: 4, height: 1, fill: '#c98b5e' },
    runs[1],
    runs[2],
  ])
})

test('in Trickfilm a figure keeps every part of Pixel, in the same order, drawn soft and lit', () => {
  render(
    <LookOfTheScreen look="animated">
      <AvatarFigure avatar={LEA} name="Lea" team="BLUE" />
    </LookOfTheScreen>,
  )

  const figure = screen.getByRole('img', { name: 'Lea' })
  const parts = [...figure.querySelectorAll('[data-testid="avatar-motion"] > g')]
  expect(parts.map((part) => part.getAttribute('data-testid'))).toEqual(
    pixelFigure(LEA, 'idle', 'BLUE').map(({ testId }) => testId),
  )
  expect(figure).toHaveAttribute('shape-rendering', 'geometricPrecision')
  expect(screen.getByTestId('avatar-head').getAttribute('filter')).toMatch(/^url\(#.+-body\)$/)
  expect(
    screen.getByTestId('avatar-head').querySelector('[fill="var(--figure-outline)"]'),
  ).toBeNull()
  expect(screen.getByTestId('avatar-face').getAttribute('filter')).toBeNull()
  expect(screen.getByTestId('avatar-shadow').querySelector('ellipse')).not.toBeNull()
})

test('in Pixel a figure stays crisp pixels without soft filters', () => {
  render(<AvatarFigure avatar={LEA} name="Lea" team="BLUE" />)

  const figure = screen.getByRole('img', { name: 'Lea' })
  expect(figure).toHaveAttribute('shape-rendering', 'crispEdges')
  expect(figure.querySelector('filter')).toBeNull()
})
