import { useState, type CSSProperties } from 'react'
import { pixelStagePictures } from '@/looks/pixelStage'

let pictures: ReturnType<typeof pixelStagePictures> | undefined

export function PixelBackdrop() {
  const [stage] = useState(() =>
    pictures === undefined ? (pictures = pixelStagePictures()) : pictures,
  )
  const style = stage
    ? ({
        '--pixel-stage-wide': `url(${stage.wide})`,
        '--pixel-stage-tall': `url(${stage.tall})`,
      } as CSSProperties)
    : undefined
  return (
    <div
      aria-hidden
      data-testid="look-backdrop"
      data-backdrop="pixel"
      className="stage-backdrop pixel-backdrop"
      style={style}
    >
      <span data-testid="scanlines" className="pixel-scanlines" />
    </div>
  )
}
