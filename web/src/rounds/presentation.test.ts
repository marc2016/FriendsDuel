import { factsLine, lineupLabel } from './presentation'

test('the facts line names lineup and duration', () => {
  expect(factsLine({ lineup: 'TEAM_VS_TEAM', minutes: 10 })).toBe('Team gegen Team · ca. 10 Min.')
  expect(lineupLabel('ONE_ON_ONE')).toBe('Eins gegen eins')
  expect(lineupLabel('EVERYONE')).toBe('Alle gleichzeitig')
  expect(lineupLabel('IN_TURN')).toBe('Reihum')
})
