import { cn } from '@/lib/utils'

// Small icons on a 9×9 pixel grid, drawn in the colour of the text. Each row is one line of the
// grid, '#' a pixel. Nothing is round: steps instead of curves, as everywhere in the Pixel look.
const ICONS = {
  room: [
    '....#....',
    '...###...',
    '..#####..',
    '.#######.',
    '#########',
    '.#.....#.',
    '.#.##..#.',
    '.#.##..#.',
    '.#######.',
  ],
  playlist: [
    '.........',
    '######...',
    '.........',
    '######...',
    '.......#.',
    '####...##',
    '.......#.',
    '####..##.',
    '.....###.',
  ],
  games: [
    '.........',
    '.#######.',
    '#########',
    '##.####.#',
    '#...##...',
    '##.####.#',
    '#########',
    '###...###',
    '.##...##.',
  ],
  players: [
    '...###...',
    '...###...',
    '....#....',
    '.#######.',
    '#..###..#',
    '...###...',
    '...#.#...',
    '..##.##..',
    '..#...#..',
  ],
  points: [
    '....#....',
    '....#....',
    '...###...',
    '#########',
    '.#######.',
    '..#####..',
    '..##.##..',
    '.##...##.',
    '.#.....#.',
  ],
  content: [
    '#######..',
    '#.....##.',
    '#.###..#.',
    '#......#.',
    '#.####.#.',
    '#......#.',
    '#.###..#.',
    '#......#.',
    '########.',
  ],
  clock: [
    '..#####..',
    '.#.....#.',
    '#...#...#',
    '#...#...#',
    '#...###.#',
    '#.......#',
    '#.......#',
    '.#.....#.',
    '..#####..',
  ],
  rules: [
    '.........',
    '.#######.',
    '#.......#',
    '#.....#.#',
    '#....#..#',
    '#.#.#...#',
    '#..#....#',
    '#.......#',
    '.#######.',
  ],
} satisfies Record<string, string[]>

export type PixelIconName = keyof typeof ICONS

export function PixelIcon({ name, className }: { name: PixelIconName; className?: string }) {
  const rows = ICONS[name]
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 9 9"
      shapeRendering="crispEdges"
      data-icon={name}
      className={cn('shrink-0 fill-current', className)}
    >
      {rows.flatMap((row, y) =>
        [...row].map((cell, x) =>
          cell === '#' ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} /> : null,
        ),
      )}
    </svg>
  )
}
