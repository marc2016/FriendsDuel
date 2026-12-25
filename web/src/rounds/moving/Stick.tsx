import { HIDE_AND_SEEK_PALETTE } from '@/looks/hideAndSeekWorld/palette'
import { useRef, useState, type PointerEvent } from 'react'

type Point = { x: number; y: number }

/** How far a direction goes to each side when the stick is pushed all the way. */
export const FULL_TILT = 100

const REACH = 48
const DEAD_PART = 0.2
const MIDDLE: Point = { x: 0, y: 0 }

type StickProps = {
  onSteer: (direction: Point) => void
  /** The colour of the knob, such as that of the own snake. */
  colour?: string
}

/** A round stick for the thumb. */
export function Stick({ onSteer, colour = HIDE_AND_SEEK_PALETTE.stick }: StickProps) {
  const base = useRef<HTMLDivElement>(null)
  const [knob, setKnob] = useState(MIDDLE)

  const steer = (event: PointerEvent) => {
    const { left, top, width, height } = base.current!.getBoundingClientRect()
    const byX = event.clientX - left - width / 2
    const byY = event.clientY - top - height / 2
    const distance = Math.sqrt(byX * byX + byY * byY)
    const scale = 1 / Math.max(REACH, distance)
    const part = { x: byX * scale, y: byY * scale }
    setKnob({ x: part.x * REACH, y: part.y * REACH })
    onSteer(
      distance < REACH * DEAD_PART
        ? MIDDLE
        : { x: Math.round(part.x * FULL_TILT), y: Math.round(part.y * FULL_TILT) },
    )
  }
  const letGo = () => {
    setKnob(MIDDLE)
    onSteer(MIDDLE)
  }

  return (
    <div
      ref={base}
      aria-hidden="true"
      data-testid="stick"
      className="flex size-36 touch-none items-center justify-center rounded-full border-4 select-none"
      style={{
        borderColor: HIDE_AND_SEEK_PALETTE.stickRing,
        backgroundColor: HIDE_AND_SEEK_PALETTE.stickField,
      }}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId)
        steer(event)
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          steer(event)
        }
      }}
      onPointerUp={letGo}
      onPointerCancel={letGo}
    >
      <div
        className="size-16 rounded-full border-4"
        style={{
          borderColor: HIDE_AND_SEEK_PALETTE.stickEdge,
          backgroundColor: colour,
          transform: `translate(${knob.x}px, ${knob.y}px)`,
        }}
      />
    </div>
  )
}
