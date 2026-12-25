import { useEffect, useState } from 'react'
import type { PixelSnakesView } from '@/generated/messages'
import { Glide } from '@/rounds/pixelSnakes/glide'

/** The field as it looks right now, drawn anew with every picture while snakes move. */
export function useGlide(view: PixelSnakesView) {
  const [glide] = useState(() => new Glide(view))
  const [picture, setPicture] = useState(() => glide.picture())

  useEffect(() => {
    glide.add(view, performance.now())
    let request = 0
    const draw = (now: number) => {
      glide.advanceTo(now)
      setPicture(glide.picture())
      if (glide.moving) {
        request = requestAnimationFrame(draw)
      }
    }
    request = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(request)
  }, [glide, view])

  return picture
}
