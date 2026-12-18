import { describe, expect, it } from 'vitest'
import { bestOffset, sampleOf, SAMPLES_KEPT, withSample } from '@/connection/clockSync'

describe('clock sync', () => {
  it('takes the middle of the round trip as the moment of the answer', () => {
    // The device clock runs 3 seconds behind; the way there and back takes 90 ms each.
    expect(sampleOf(1_000, 4_090, 1_180)).toEqual({ roundTrip: 180, offset: 3_000 })
  })

  it('trusts the sample with the shortest round trip', () => {
    const samples = [
      sampleOf(0, 3_200, 300),
      sampleOf(1_000, 4_010, 1_020),
      sampleOf(2_000, 5_100, 2_100),
    ]

    expect(bestOffset(samples)).toBe(3_000)
  })

  it('knows no offset without samples', () => {
    expect(bestOffset([])).toBeUndefined()
  })

  it('keeps only the latest samples', () => {
    let samples = [sampleOf(0, 10, 0)]
    for (let sample = 0; sample < SAMPLES_KEPT; sample++) {
      samples = withSample(samples, sampleOf(100, 5_150, 200))
    }

    expect(samples).toHaveLength(SAMPLES_KEPT)
    expect(bestOffset(samples)).toBe(5_000)
  })
})
