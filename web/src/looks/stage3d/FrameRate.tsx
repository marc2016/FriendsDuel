import { useEffect, useState } from 'react'
import { onStage3d } from '@/looks/stage3d/engine'

type Speed = {
  framesPerSecond: number
  longestMillis: number
  drawCalls: number
  triangles: number
}

/** With `?bildrate` in the address the 3D show says how fast it runs on this device. */
export function FrameRate() {
  const [speed, setSpeed] = useState<Speed>()
  const shown = new URLSearchParams(window.location.search).has('bildrate')
  useEffect(() => (shown ? onStage3d('speed', setSpeed) : undefined), [shown])
  if (!shown || !speed) return null
  return (
    <p data-testid="frame-rate" className="stage3d-frame-rate">
      {Math.round(speed.framesPerSecond)} Bilder/s · längstes {Math.round(speed.longestMillis)} ms ·{' '}
      {speed.drawCalls} Zeichenaufrufe
    </p>
  )
}
