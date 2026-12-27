import favicon from '../../public/favicon.svg?raw'
import logo from '../../public/logo.svg?raw'
import { crestSvg } from './crestSvg'

test('the icon of the page is the compact pixel crest', () => {
  expect(favicon).toBe(crestSvg('compact'))
})

test('the logo file is the full pixel crest with the name', () => {
  expect(logo).toBe(crestSvg('full'))
})

test.each(['full', 'compact'] as const)('the %s crest holds only rects on whole cells', (shape) => {
  const svg = crestSvg(shape)
  expect(svg).not.toMatch(/<(path|circle|ellipse|polygon)/)
  for (const [, x, y, width] of svg.matchAll(/x="([^"]+)" y="([^"]+)" width="([^"]+)"/g)) {
    expect([x, y, width].every((value) => Number.isInteger(Number(value)))).toBe(true)
  }
})
