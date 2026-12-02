import { useEffect, useRef, useState } from 'react'

const COUNT_UP_MILLIS = 800
const WAIT_FOR_CHANGE_MILLIS = 500

// The view with the new points arrives just before their change is reported and the count starts.
// A view whose change is never reported, as after reconnecting, shows its points a moment later.
export function useCountUp(points: number, changeId: number | undefined, previousPoints = points) {
  const [shownPoints, setShownPoints] = useState(previousPoints)
  const lastShown = useRef(previousPoints)
  const countedChangeId = useRef<number>(undefined)
  const animated = !animationsAreOff()

  useEffect(() => {
    if (!animated) {
      return
    }
    const show = (shown: number) => {
      lastShown.current = shown
      setShownPoints(shown)
    }
    if (changeId === countedChangeId.current) {
      const jump = setTimeout(() => show(points), WAIT_FOR_CHANGE_MILLIS)
      return () => clearTimeout(jump)
    }
    countedChangeId.current = changeId
    const from = lastShown.current
    let start: number | undefined
    let frame = requestAnimationFrame(function step(now) {
      start ??= now
      const progress = Math.min((now - start) / COUNT_UP_MILLIS, 1)
      show(Math.round(from + (points - from) * progress))
      if (progress < 1) {
        frame = requestAnimationFrame(step)
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [animated, changeId, points])

  return animated ? shownPoints : points
}

function animationsAreOff() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
