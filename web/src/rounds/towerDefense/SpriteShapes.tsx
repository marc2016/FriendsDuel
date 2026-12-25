import { useLook } from '@/looks/lookContext'
import { runsOf, softLayersOf } from '@/rounds/towerDefense/sprites'

/** The shapes of a sprite inside an SVG, one unit for each of its pixels. */
export function SpriteShapes({
  sprite,
  colours,
}: {
  sprite: string[]
  colours: Record<string, string>
}) {
  const look = useLook()
  if (look === 'animated') {
    return softLayersOf(sprite).map(({ role, path }) => (
      <path key={role} d={path} fill={colours[role]} />
    ))
  }
  return runsOf(sprite).map(({ x, y, width, role }) => (
    <rect key={`${x}-${y}`} x={x} y={y} width={width} height={1} fill={colours[role]} />
  ))
}
