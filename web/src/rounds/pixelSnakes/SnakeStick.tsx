import { useEffect, useRef, useState } from 'react'
import type { Direction, PixelSnakesView, SnakeView } from '@/generated/messages'
import { snakeColour } from '@/looks/pixelSnakesPalette'
import { Stick } from '@/rounds/moving/Stick'
import { heldDirection, turnsTo, type Held } from '@/rounds/pixelSnakes/stickSteering'
import type { Act } from '@/rounds/roundTypes'

/** The server plans at most so many turns; a further one would get lost. */
const MOST_PLANNED = 2

/** If a turn does not show after so many places, it got lost and is sent again. */
const LOST_AFTER_PLACES = 3

type Sent = { to: Direction; heading: Direction; head: number }

type SnakeStickProps = {
  /** The own snake moves and may be steered. */
  enabled: boolean
  act: Act
  view: PixelSnakesView
  own: SnakeView
}

/**
 * A stick for the thumb. The snake goes where the stick points for as long as it is held, also when
 * the direction only becomes possible later, such as after a restart.
 */
export function SnakeStick({ enabled, act, view, own }: SnakeStickProps) {
  const [held, setHeld] = useState<Held | null>(null)
  const sent = useRef<Sent | null>(null)

  useEffect(() => {
    if (!enabled) {
      sent.current = null
      return
    }
    const heading = view.planned.at(-1) ?? own.direction
    const last = sent.current
    const underWay =
      last !== null &&
      last.heading === heading &&
      placesBetween(last.head, own.cells[0], view.width) <= LOST_AFTER_PLACES
    const goesTo = underWay ? last.to : heading
    const free = MOST_PLANNED - view.planned.length
    if (!held || free <= 0) {
      return
    }
    const turns = turnsTo(held, goesTo, view, own).slice(0, free)
    turns.forEach((turn) => act('SUGGEST', { text: turn.toLowerCase() }))
    if (turns.length > 0) {
      sent.current = { to: turns[turns.length - 1], heading, head: own.cells[0] }
    }
  }, [held, enabled, act, view, own])

  return (
    <Stick
      colour={snakeColour(own.colour)}
      onSteer={(direction) =>
        setHeld((before) => {
          const now = heldDirection(direction, before)
          return now?.to === before?.to && now?.lean === before?.lean ? before : now
        })
      }
    />
  )
}

function placesBetween(one: number, other: number, width: number) {
  return (
    Math.abs((one % width) - (other % width)) +
    Math.abs(Math.floor(one / width) - Math.floor(other / width))
  )
}
