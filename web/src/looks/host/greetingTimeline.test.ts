import { describe, expect, it } from 'vitest'
import type { PauseView } from '@/generated/messages'
import { greetingAt, isWaving } from './greetingTimeline'

const GREETING_START = 1_020_000

const pause: PauseView = {
  since: 1_000_000,
  missingTeams: [],
  forMissingTeam: false,
  intro: true,
  reading: false,
  standings: false,
  introEndsAt: GREETING_START + 3 * 4_000,
  greetingStartsAt: GREETING_START,
  greetings: [
    { nickname: 'Anna', sentence: 4 },
    { nickname: 'Ben', sentence: 0 },
    { nickname: 'Carla', sentence: 9 },
  ],
  endsAt: null,
}

describe('the greeting of the show host', () => {
  it('has not begun while the red carpet is still rolled out', () => {
    expect(greetingAt(pause, GREETING_START - 1)).toBeUndefined()
  })

  it('greets one guest after the other, four seconds each, in the order of the server', () => {
    expect(greetingAt(pause, GREETING_START)).toEqual({ nickname: 'Anna', sentence: 4 })
    expect(greetingAt(pause, GREETING_START + 4_000 + 1_500)).toEqual({
      nickname: 'Ben',
      sentence: 0,
    })
    expect(greetingAt(pause, GREETING_START + 11_999)?.nickname).toBe('Carla')
  })

  it('is over once the intro pause is planned to end', () => {
    expect(greetingAt(pause, GREETING_START + 3 * 4_000)).toBeUndefined()
    expect(
      greetingAt({ ...pause, introEndsAt: GREETING_START + 6_000 }, GREETING_START + 6_000),
    ).toBeUndefined()
  })

  it('lets the greeted guest wave for a second and a half from the moment of the wave', () => {
    const wave = { type: 'waved' as const, nickname: 'Anna', at: GREETING_START + 1_000 }

    expect(isWaving(wave, 'Anna', GREETING_START + 999)).toBe(false)
    expect(isWaving(wave, 'Anna', GREETING_START + 1_000)).toBe(true)
    expect(isWaving(wave, 'Anna', GREETING_START + 2_499)).toBe(true)
    expect(isWaving(wave, 'Anna', GREETING_START + 2_500)).toBe(false)
    expect(isWaving(wave, 'Ben', GREETING_START + 1_500)).toBe(false)
    expect(isWaving(undefined, 'Anna', GREETING_START + 1_500)).toBe(false)
  })
})
