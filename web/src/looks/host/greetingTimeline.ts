import type { GreetingView, PauseView, Waved } from '@/generated/messages'
import { HOST_WALK_SECONDS } from './hostWay'

// The same length as the server gives each greeting in the intro pause.
export const GREETING_MILLIS = 4_000
const WAVE_MILLIS = 1_500

// The red carpet runs until the greeting begins, the greeting until the intro pause ends.
export function greetingHasBegun(
  pause: PauseView,
  serverNow: number,
): pause is PauseView & { greetingStartsAt: number } {
  return pause.greetingStartsAt !== null && serverNow >= pause.greetingStartsAt
}

export function greetingAt(pause: PauseView, serverNow: number) {
  if (!greetingHasBegun(pause, serverNow)) {
    return undefined
  }
  const index = Math.floor((serverNow - pause.greetingStartsAt) / GREETING_MILLIS)
  if (index >= pause.greetings.length || serverNow >= (pause.introEndsAt ?? Infinity)) {
    return undefined
  }
  return pause.greetings[index]
}

export function isWaving(wave: Waved | undefined, nickname: string, serverNow: number) {
  return wave?.nickname === nickname && serverNow >= wave.at && serverNow < wave.at + WAVE_MILLIS
}

/** How the host comes to a guest: from the one greeted before, as soon as the greeting begins. */
export function hostWalkTo(greeting: GreetingView, pause: PauseView) {
  const index = pause.greetings.indexOf(greeting)
  return {
    from: (pause.greetings[index - 1] ?? greeting).nickname,
    to: greeting.nickname,
    startedAt: (pause.greetingStartsAt ?? 0) + index * GREETING_MILLIS,
    millis: HOST_WALK_SECONDS * 1000,
  }
}
