import { useLayoutEffect, useRef, useState } from 'react'
import { SoftSkyline } from '@/looks/softSkyline/SoftSkyline'
import { CITY_HEIGHT } from '@/looks/softSkyline/softSkyline'

/** The city grows in steps, so that a window being resized does not build it anew at every pixel. */
const STEP = 40
const UNMEASURED = 1600

// The stage of Trickfilm: the city of Pixel at dusk, as a 3D animated feature film would light it.
export function AnimatedBackdrop({ still = false }: { still?: boolean }) {
  const cityRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(UNMEASURED)
  useLayoutEffect(() => {
    const city = cityRef.current
    if (!city || typeof ResizeObserver !== 'function') return
    const measure = () => {
      if (city.clientHeight === 0) return
      setWidth(Math.ceil((city.clientWidth / city.clientHeight) * (CITY_HEIGHT / STEP)) * STEP)
    }
    measure()
    const resizes = new ResizeObserver(measure)
    resizes.observe(city)
    return () => resizes.disconnect()
  }, [])

  return (
    <div
      aria-hidden
      data-testid="look-backdrop"
      data-backdrop="animated"
      data-scene="skyline"
      data-still={still}
      className="stage-backdrop animated-backdrop"
    >
      <div ref={cityRef} data-testid="soft-skyline" className="soft-skyline">
        <SoftSkyline width={width} />
      </div>
    </div>
  )
}
