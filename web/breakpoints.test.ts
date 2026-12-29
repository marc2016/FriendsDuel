import { readdirSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

// A phone held sideways is wider than md, but counts as a phone (issue 468).
it('every breakpoint in the style sheets asks for some height as well', () => {
  const sheets = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter((name) =>
    name.endsWith('.css'),
  )
  const byWidthAlone = sheets.flatMap((name) =>
    readFileSync(`src/${name}`, 'utf8')
      .split('{')
      .map((part) => part.slice(part.lastIndexOf('@media')))
      .filter((query) => query.startsWith('@media') && query.includes('--breakpoint-'))
      .filter((query) => !query.includes('height')),
  )

  expect(sheets).toContain('index.css')
  expect(byWidthAlone).toEqual([])
})
