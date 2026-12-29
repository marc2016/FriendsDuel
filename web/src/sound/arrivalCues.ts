import { GREETING_MILLIS } from '@/looks/host/greetingTimeline'
import { ARRIVAL_FLASHES, OPENING_FLASHES, STEP_OUT } from '@/looks/redCarpet/choreography'
import { INTRO_ARRIVAL_MILLIS, INTRO_OPENING_MILLIS } from '@/looks/redCarpet/introTimeline'
import type { Recording } from './SoundBoard'

/** A sound at a moment of the server's clock. */
export type ArrivalCue = { at: number; recording: Recording; volume: number; speed?: number }

const CLICK_VOLUME = 0.35
/** A second photographer presses the shutter right after the one whose flash is seen. */
const SECOND_CLICK_MILLIS = 110
const SECOND_CLICK_VOLUME = 0.15
// No two cameras sound quite the same.
const CLICK_SPEEDS = [1, 1.12, 0.92, 1.05, 0.86]

const CHEER_VOLUME = 0.35
/** The studio welcomes the first candidate loudly, the others quietly, below the host's words. */
const FIRST_APPLAUSE_VOLUME = 0.3
const APPLAUSE_VOLUME = 0.15

/**
 * What is to be heard while the guests arrive (issue 459): a click with every flash of a camera,
 * cheers as each guest steps out of the limousine, and applause for each candidate in the studio.
 */
export function arrivalCues({
  since,
  arrivals,
  greetingStartsAt,
  greetings,
}: {
  since: number
  /** How many guests come by limousine, and how many of them the host greets after that. */
  arrivals: number
  greetingStartsAt: number | null
  greetings: number
}): ArrivalCue[] {
  const firstArrival = since + INTRO_OPENING_MILLIS
  const arrivalStarts = Array.from(
    { length: arrivals },
    (_, index) => firstArrival + index * INTRO_ARRIVAL_MILLIS,
  )
  const flashes = [
    ...OPENING_FLASHES.map(([at]) => since + at),
    ...arrivalStarts.flatMap((start) => ARRIVAL_FLASHES.map((at) => start + at)),
  ]
  const clicks = flashes.flatMap((at, index): ArrivalCue[] => [
    { at, recording: 'cameraClick', volume: CLICK_VOLUME, speed: clickSpeed(index) },
    {
      at: at + SECOND_CLICK_MILLIS,
      recording: 'cameraClick',
      volume: SECOND_CLICK_VOLUME,
      speed: clickSpeed(index + 2),
    },
  ])
  const cheers = arrivalStarts.map((start, index): ArrivalCue => ({
    at: start + STEP_OUT[0],
    recording: index % 2 === 0 ? 'arrivalCheer' : 'arrivalApplause',
    volume: CHEER_VOLUME,
  }))
  const applause =
    greetingStartsAt === null
      ? []
      : Array.from({ length: greetings }, (_, index): ArrivalCue => ({
          at: greetingStartsAt + index * GREETING_MILLIS,
          recording: 'applause',
          volume: index === 0 ? FIRST_APPLAUSE_VOLUME : APPLAUSE_VOLUME,
        }))
  return [...clicks, ...cheers, ...applause].sort((one, other) => one.at - other.at)
}

function clickSpeed(index: number) {
  return CLICK_SPEEDS[index % CLICK_SPEEDS.length]
}
