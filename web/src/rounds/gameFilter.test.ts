import { matchesFilter } from './gameFilter'

const words = {
  name: 'Stadt, Land, Fluss',
  description: 'Alle schreiben Wörter mit demselben Buchstaben.',
  level: 'INTERMEDIATE' as const,
}

it.each(['', '  ', 'fluss', 'STADT', 'land stadt', 'Stadt, Land', 'worter', 'Wörter', 'buchst'])(
  'finds a game by "%s"',
  (search) => {
    expect(matchesFilter(words, { search })).toBe(true)
  },
)

it.each(['see', 'stadt see'])('does not find a game by "%s"', (search) => {
  expect(matchesFilter(words, { search })).toBe(false)
})

it('needs both the level and the searched words', () => {
  expect(matchesFilter(words, { search: 'stadt', level: 'INTERMEDIATE' })).toBe(true)
  expect(matchesFilter(words, { search: 'stadt', level: 'EXPERT' })).toBe(false)
  expect(matchesFilter(words, { search: 'see', level: 'INTERMEDIATE' })).toBe(false)
})
