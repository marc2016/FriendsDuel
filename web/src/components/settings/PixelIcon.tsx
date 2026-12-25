import { cn } from '@/lib/utils'
import { useLook } from '@/looks/lookContext'
import { SOFT_MENU_ICONS } from '@/looks/softMenuIcons'

// Small icons on a 9×9 pixel grid, drawn in the colour of the text. Each row is one line of the
// grid, '#' a pixel. Nothing is round: steps instead of curves, as everywhere in the Pixel look.
const ICONS = {
  crown: [
    '.........',
    '....#....',
    '#...#...#',
    '#..###..#',
    '##.###.##',
    '#########',
    '#########',
    '.........',
    '#########',
  ],
  menu: [
    '.........',
    '#########',
    '#########',
    '.........',
    '#########',
    '.........',
    '#########',
    '#########',
    '.........',
  ],
  expand: [
    '####.####',
    '#.......#',
    '#.......#',
    '#.......#',
    '.........',
    '#.......#',
    '#.......#',
    '#.......#',
    '####.####',
  ],
  shrink: [
    '..#...#..',
    '..#...#..',
    '###...###',
    '.........',
    '.........',
    '.........',
    '###...###',
    '..#...#..',
    '..#...#..',
  ],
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
  flag: [
    '.##......',
    '.#######.',
    '.########',
    '.#######.',
    '.######..',
    '.#######.',
    '.##......',
    '.##......',
    '.##......',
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
  const soft = useLook() === 'animated'
  const rows = ICONS[name]
  if (soft) {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        data-icon={name}
        className={cn('shrink-0 fill-current', className)}
      >
        {SOFT_MENU_ICONS[name]}
      </svg>
    )
  }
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
