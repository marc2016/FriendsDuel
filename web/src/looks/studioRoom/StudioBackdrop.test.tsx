import type { MatchView, RoomView } from '@/generated/messages'
import { shotOf } from './StudioBackdrop'

const upcoming = {
  number: 2,
  count: 3,
  roundType: 'testRound',
  settings: {},
  multiplier: 1,
  hidden: false,
}

const roomWith = (phase: RoomView['phase'], match?: Partial<MatchView>) =>
  ({ phase, match: match && { pause: null, ...match } }) as RoomView

describe('the camera of the studio', () => {
  it('shows the game area in the lobby, in a round and below the card of the next game', () => {
    expect(shotOf(roomWith('LOBBY'))).toBe('game')
    expect(shotOf(roomWith('ROUND', { upcoming: null }))).toBe('game')
    expect(shotOf(roomWith('ROUND_BREAK', { upcoming }))).toBe('game')
  })

  it('shows the talk show corner while the next game is open, during the greeting and at the end', () => {
    expect(shotOf(roomWith('ROUND_BREAK', { upcoming: null }))).toBe('talk')
    expect(
      shotOf(roomWith('ROUND_BREAK', { upcoming: { ...upcoming, roundType: null, hidden: true } })),
    ).toBe('talk')
    const intro = { intro: true } as MatchView['pause']
    expect(shotOf(roomWith('ROUND_BREAK', { upcoming, pause: intro }))).toBe('talk')
    expect(shotOf(roomWith('RESULT', { upcoming: null }))).toBe('talk')
  })
})
