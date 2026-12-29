import { useEffect, useState } from 'react'
import { PIXEL_RACE_PALETTE } from '@/looks/pixelRace/palette'
import type { SignalAt } from '@/rounds/roundTypes'

const LAMPS = [3, 2, 1]
const GREEN_MILLIS = 1200

type TrafficLightProps = {
  /** When the light turns green, in the time of this device. */
  signalAt?: SignalAt
  driving: boolean
}

/** Three red lamps that come on one after the other, and then green for a moment. */
export function TrafficLight({ signalAt, driving }: TrafficLightProps) {
  const [left, setLeft] = useState<number | null>(null)
  const [green, setGreen] = useState(false)
  const [drove, setDrove] = useState(driving)

  if (drove !== driving) {
    setDrove(driving)
    setGreen(driving)
  }

  useEffect(() => {
    if (!green) {
      return
    }
    const over = setTimeout(() => setGreen(false), GREEN_MILLIS)
    return () => clearTimeout(over)
  }, [green])

  useEffect(() => {
    if (!signalAt || driving) {
      return
    }
    const look = () => setLeft(Math.max(0, Math.ceil((signalAt - Date.now()) / 1000)))
    const looking = setInterval(look, 50)
    return () => clearInterval(looking)
  }, [signalAt, driving])

  if (!green && (driving || !signalAt)) {
    return null
  }
  const { green: go, red, off, ink } = PIXEL_RACE_PALETTE
  const count = left ?? LAMPS.length + 1
  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2">
      <div
        data-stage-panel
        className="flex gap-2 border-4 p-2 in-data-[look=animated]:rounded-full"
        style={{ backgroundColor: ink, borderColor: off }}
      >
        {LAMPS.map((lamp) => (
          <span
            key={lamp}
            data-stage-panel
            className="size-8 in-data-[look=animated]:rounded-full md:size-14"
            style={{ backgroundColor: green ? go : count <= lamp ? red : off }}
          />
        ))}
      </div>
      <p
        role="status"
        data-stage-panel
        data-stage-text
        className="px-3 in-data-[look=animated]:rounded-full font-display text-4xl text-gold md:text-6xl"
        style={{ backgroundColor: ink }}
      >
        {green ? 'Los!' : count <= LAMPS.length && count > 0 ? count : 'Bereit?'}
      </p>
    </div>
  )
}
