import type { RoundEffectOccurred, ServerMessageUnion } from '@/generated/messages'
import type { RoundEffect } from '@/rounds/roundTypes'

// Effects that only say where things are at the moment. They come twenty times a second, each one
// replaces the one before, and the picture that shows them runs on its own. As show moments they
// would render the whole page anew every time.
const MOVEMENTS: ReadonlySet<string> = new Set([
  'litWalks',
  'hiddenWalks',
  'aliensMoved',
  'carsMoved',
  'museumSeen',
  'sneakersMoved',
])

type Listener = (movement: RoundEffect) => void

const listeners = new Set<Listener>()

export function isMovement(message: ServerMessageUnion): message is RoundEffectOccurred {
  return message.type === 'roundEffect' && MOVEMENTS.has(message.effect.type)
}

export function tellMovement(movement: RoundEffect) {
  listeners.forEach((listener) => listener(movement))
}

/** Calls the listener with every movement until the returned function is called. */
export function onMovement(listener: Listener) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
