import { FIXED_COLOUR } from '@/looks/fixedColour'

// The colours a player picks for the parts of a figure belong to the figure, not to the look.
const SOURCES = import.meta.glob<string>(
  [
    '../{components,pages,rounds,avatar}/**/*.{ts,tsx}',
    '!**/*.test.{ts,tsx}',
    '!../avatar/parts.ts',
  ],
  { query: '?raw', import: 'default', eager: true },
)

test('no component, page, round view or figure drawing holds a colour of its own', () => {
  const colouredLines = Object.entries(SOURCES).flatMap(([file, source]) =>
    source
      .split('\n')
      .filter((line) => FIXED_COLOUR.test(line))
      .map((line) => `${file}: ${line.trim()}`),
  )

  expect(Object.keys(SOURCES)).toContain('../components/Logo.tsx')
  expect(colouredLines).toEqual([])
})
