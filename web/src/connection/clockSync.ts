/**
 * The device sets its clock by the server like NTP: it sends its time, the server answers at once
 * with its own, and the middle of the round trip is taken as the moment of the answer. The sample
 * with the shortest round trip is the most exact; its error is at most half that round trip.
 */
export type ClockSample = { roundTrip: number; offset: number }

/** How many of the latest samples count; older ones may stem from another network. */
export const SAMPLES_KEPT = 12

/** Samples sent at once when connecting, and again every {@link RESYNC_MILLIS}. */
export const SAMPLES_ON_CONNECT = 5
export const SAMPLES_ON_RESYNC = 3
export const SAMPLE_SPACING_MILLIS = 150
export const RESYNC_MILLIS = 30_000

export function sampleOf(sentAt: number, serverTime: number, receivedAt: number): ClockSample {
  return {
    roundTrip: receivedAt - sentAt,
    offset: serverTime - (sentAt + receivedAt) / 2,
  }
}

export function withSample(samples: ClockSample[], sample: ClockSample) {
  return [...samples, sample].slice(-SAMPLES_KEPT)
}

/** The offset to add to the device's clock to get server time, from the best sample. */
export function bestOffset(samples: ClockSample[]): number | undefined {
  let best: ClockSample | undefined
  for (const sample of samples) {
    if (sample.roundTrip >= 0 && (!best || sample.roundTrip < best.roundTrip)) {
      best = sample
    }
  }
  return best && Math.round(best.offset)
}
