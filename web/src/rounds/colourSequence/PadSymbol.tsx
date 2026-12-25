import type { Pad } from '@/generated/messages'
import { PixelSign } from '@/looks/PixelSign'

// 7 x 7 pixel signs, so a field is known without its colour.
const SIGNS: Record<Pad, string[]> = {
  RED: ['...#...', '..###..', '..###..', '.#####.', '.#####.', '#######', '.......'],
  BLUE: ['.......', '.#####.', '.#...#.', '.#...#.', '.#...#.', '.#####.', '.......'],
  GREEN: ['...#...', '...#...', '...#...', '#######', '...#...', '...#...', '...#...'],
  YELLOW: ['...#...', '..###..', '.#####.', '#######', '.#####.', '..###..', '...#...'],
}

/** The sign of a field, in the current text colour. */
export function PadSymbol({ pad, className }: { pad: Pad; className?: string }) {
  return <PixelSign rows={SIGNS[pad]} className={className} />
}
