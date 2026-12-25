import { useLayoutEffect, useRef, useState } from 'react'
import { useFullGameArea } from '@/lib/fullGameArea'
import { useWideScreen } from '@/lib/useWideScreen'
import { ROWS } from './paths'

/** A place is at most so many times wider than high. */
export const WIDEST_PLACE = 2
const GAP = 8
/** What stands above and below the field of the opponent: the coins and two lines. */
const BESIDE_OPPONENT = 150

type Size = { width: number; height: number }

export type WideFields = {
  /** How many times wider than high a place is drawn. */
  spread: number
  own: Size
  /** The column with the coins and the field of the opponent. */
  side: number
}

/**
 * The own field and that of the opponent side by side over the whole width (issue 344). The places
 * get wider and not the fields larger, because the height of the screen is used up already.
 */
export function wideFields(columns: number, { width, height }: Size): WideFields {
  const square = columns / ROWS
  const opponent = Math.max(0, height - BESIDE_OPPONENT)
  const room = Math.max(0, width - GAP)
  const wanted = room / (square * (height + opponent) || 1)
  const spread = Math.min(WIDEST_PLACE, Math.max(1, wanted))
  const smaller = Math.min(1, wanted)
  const ownHeight = height * smaller
  return {
    spread,
    own: { width: ownHeight * square * spread, height: ownHeight },
    side: opponent * smaller * square * spread,
  }
}

/** Measures the element the fields stand in; undefined where they keep their usual form. */
export function useWideFields(columns: number) {
  const place = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState<Size>()
  const full = useFullGameArea()
  const wide = useWideScreen() && full

  useLayoutEffect(() => {
    const element = place.current
    if (!wide || !element) return
    const measure = () => setSize({ width: element.clientWidth, height: element.clientHeight })
    measure()
    const resized = new ResizeObserver(measure)
    resized.observe(element)
    return () => resized.disconnect()
  }, [wide])

  return { place, wide, fields: wide && size ? wideFields(columns, size) : undefined }
}
