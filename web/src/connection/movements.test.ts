import type { ServerMessageUnion } from '@/generated/messages'
import { isMovement, onMovement, tellMovement } from '@/connection/movements'

const walks = { type: 'hiddenWalks' as const, time: 50, figures: [] }
const occurred = (effect: object) =>
  ({ type: 'roundEffect', roundType: 'hideAndSeek', effect }) as ServerMessageUnion

it('tells movements only to those who listen', () => {
  const listener = vi.fn()
  const stop = onMovement(listener)

  tellMovement(walks)
  stop()
  tellMovement(walks)

  expect(listener).toHaveBeenCalledExactlyOnceWith(walks)
})

it('leaves show moments to the page', () => {
  expect(isMovement(occurred(walks))).toBe(true)
  expect(isMovement(occurred({ type: 'aliensMoved' }))).toBe(true)
  expect(isMovement(occurred({ type: 'carsMoved' }))).toBe(true)
  expect(isMovement(occurred({ type: 'giggled', places: [] }))).toBe(false)
  expect(isMovement({ type: 'roomLeft' } as ServerMessageUnion)).toBe(false)
})
