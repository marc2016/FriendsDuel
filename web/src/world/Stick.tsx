import { useRef, useState, type PointerEvent } from 'react'
import type { Point } from './link'
import { FULL_SPEED } from './steps'

const REACH = 48
const DEAD_PART = 0.2
const MIDDLE: Point = { x: 0, y: 0 }

/** A round stick for the thumb. */
export function Stick({ onSteer }: { onSteer: (direction: Point) => void }) {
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
        : { x: Math.round(part.x * FULL_SPEED), y: Math.round(part.y * FULL_SPEED) },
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
      className="flex size-36 touch-none items-center justify-center rounded-full border-4 border-[#5a5070] bg-[#141c5a]/70 select-none"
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
        className="size-16 rounded-full border-4 border-[#8a1428] bg-[#ff3b4f]"
        style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
      />
    </div>
  )
}
