import { useSkylineCanvas } from '@/looks/skyline/useSkylineCanvas'

export function PixelBackdrop({ still = false }: { still?: boolean }) {
  const canvasRef = useSkylineCanvas(still)
  return (
    <div
      aria-hidden
      data-testid="look-backdrop"
      data-backdrop="pixel"
      data-scene="skyline"
      data-still={still}
      className="stage-backdrop pixel-backdrop"
    >
      <canvas ref={canvasRef} data-testid="skyline-canvas" className="pixel-skyline-canvas" />
      <span data-testid="scanlines" className="pixel-scanlines" />
    </div>
  )
}
