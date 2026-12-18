import { useLayoutEffect, useRef, useState } from 'react'
import type { PictureZoomView } from '@/generated/messages'
import { cn } from '@/lib/utils'

const DEFAULT_RATIO = 4 / 3

function prefersReducedMotion() {
  return typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false
}

type ZoomImageProps = {
  view: PictureZoomView
  /** The space the picture may fill. */
  className?: string
  /** The frame right around the picture. */
  frameClassName?: string
}

/**
 * The picture as the server cuts it for this stage. While it zooms, the next stage lies on top
 * and moves from where this stage sits in it out to its whole part over one stage, so the zoom
 * runs smoothly and the next picture is loaded before it is needed. Every new view starts the
 * movement again from the stage of the view. Without animations it just shows each stage.
 */
export function ZoomImage({ view, className, frameClassName }: ZoomImageProps) {
  const [ratio, setRatio] = useState(DEFAULT_RATIO)
  const [failed, setFailed] = useState<string | null>(null)
  const zooming = view.phase === 'zooming' && !prefersReducedMotion()
  if (!view.imageUrl) {
    return null
  }
  return (
    <div className={cn('grid min-h-0 w-full place-items-center [container-type:size]', className)}>
      <div
        data-testid="zoom-image"
        data-stage={view.stage}
        className={cn('relative overflow-hidden bg-ink', frameClassName)}
        style={{ width: `min(100cqw, calc(100cqh * ${ratio}))`, aspectRatio: ratio }}
      >
        {failed === view.imageUrl ? (
          <p className="absolute inset-0 grid place-items-center p-2 text-center text-muted-foreground">
            Bild lädt nicht
          </p>
        ) : (
          <img
            src={view.imageUrl}
            alt={`Ausschnitt, Stufe ${view.stage} von 20`}
            className="absolute inset-0 h-full w-full"
            onLoad={(event) => {
              const { naturalWidth, naturalHeight } = event.currentTarget
              if (naturalWidth > 0 && naturalHeight > 0) {
                setRatio(naturalWidth / naturalHeight)
              }
            }}
            onError={() => setFailed(view.imageUrl)}
          />
        )}
        {view.nextImageUrl &&
          (zooming && view.zoomFrom ? (
            <NextStage
              key={view.nextImageUrl}
              url={view.nextImageUrl}
              from={view.zoomFrom}
              seconds={view.stageSeconds}
            />
          ) : (
            <img src={view.nextImageUrl} alt="" hidden />
          ))}
      </div>
    </div>
  )
}

type NextStageProps = {
  url: string
  from: NonNullable<PictureZoomView['zoomFrom']>
  seconds: number
}

function NextStage({ url, from, seconds }: NextStageProps) {
  const image = useRef<HTMLImageElement>(null)
  const [loaded, setLoaded] = useState(false)
  useLayoutEffect(() => {
    const element = image.current
    if (!loaded || !element || typeof element.animate !== 'function') {
      return
    }
    const start = `translate(${(-from.left / from.size) * 100}%, ${(-from.top / from.size) * 100}%) scale(${1 / from.size})`
    const animation = element.animate([{ transform: start }, { transform: 'none' }], {
      duration: seconds * 1000,
      easing: 'linear',
      fill: 'forwards',
    })
    return () => animation.cancel()
  }, [loaded, from, seconds])
  return (
    <img
      ref={image}
      src={url}
      alt=""
      data-testid="zoom-next-stage"
      className={cn('absolute inset-0 h-full w-full origin-top-left', !loaded && 'opacity-0')}
      onLoad={() => setLoaded(true)}
    />
  )
}
