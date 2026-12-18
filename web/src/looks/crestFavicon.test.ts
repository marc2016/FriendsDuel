import favicon from '../../public/favicon.svg?raw'
import { crestFaviconSvg } from './crestFavicon'

test('the icon of the page is the compact pixel crest', () => {
  expect(favicon).toBe(crestFaviconSvg())
})

test('the icon holds nothing round, only rects on whole cells', () => {
  const svg = crestFaviconSvg()
  expect(svg).not.toMatch(/<(path|circle|ellipse|polygon)/)
  for (const [, x, y, width] of svg.matchAll(/x="([^"]+)" y="([^"]+)" width="([^"]+)"/g)) {
    expect([x, y, width].every((value) => Number.isInteger(Number(value)))).toBe(true)
  }
})
