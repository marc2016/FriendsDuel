import { useEffect, useId, useState, type ReactNode } from 'react'
import { ShowMomentsContext, type NumberedShowMoment } from '@/connection/showMoments'
import { PlaySoundContext } from '@/sound/playSound'

const LOOP_MILLIS = 8000
const NO_MOMENTS: NumberedShowMoment[] = []
const silent = () => {}

function prefersReducedMotion() {
  return typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false
}

/** Plays the frames of a game's example in a loop, or shows its last frame while animations are off. */
export function ExampleClipLoop({ frames }: { frames: ReactNode[] }) {
  const labelId = useId()
  const [still] = useState(prefersReducedMotion)
  const [shown, setShown] = useState(0)

  useEffect(() => {
    if (still) return
    const timer = setInterval(
      () => setShown((index) => (index + 1) % frames.length),
      LOOP_MILLIS / frames.length,
    )
    return () => clearInterval(timer)
  }, [still, frames.length])

  return (
    <figure className="example-clip" aria-labelledby={labelId}>
      <figcaption id={labelId} className="example-clip-label">
        Beispiel
      </figcaption>
      <PlaySoundContext value={silent}>
        <ShowMomentsContext value={NO_MOMENTS}>
          {still ? frames.at(-1) : frames[shown]}
        </ShowMomentsContext>
      </PlaySoundContext>
    </figure>
  )
}
