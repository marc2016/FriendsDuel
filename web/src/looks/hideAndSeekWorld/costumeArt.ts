import type { Costume } from '@/generated/messages'
import { PROP_ART, type Paint, type PropArt } from './propArt'

const INK = '#0b0716'

export const COSTUME_ART: Record<Costume, PropArt> = {
  BARREL: PROP_ART.barrel,
  CRATES: PROP_ART.crates,
  BUSH: PROP_ART.bush,
  HAY: PROP_ART.hay,
}

/** Eyes and feet that show the own team who is no real thing. */
export function drawPlayerInside(paint: Paint) {
  for (const x of [-9, 3]) {
    paint(x, -26, 7, 8, INK)
    paint(x + 1, -25, 5, 6, '#ffffff')
    paint(x + 3, -23, 2, 3, INK)
  }
  for (const x of [-9, 3]) {
    paint(x, -4, 7, 4, INK)
    paint(x + 1, -3, 5, 2, '#ffd23f')
  }
}
