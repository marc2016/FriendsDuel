/** Where a name stands: the middle of its lower edge and its size. */
export type NamePlace = { x: number; y: number; width: number; height: number }

/**
 * How far each name moves up so that none covers another. The name of the figure in front, which
 * is the lowest, stays where it is, and the ones behind go above it.
 */
export function liftedNames(names: NamePlace[]): number[] {
  const lifts = names.map(() => 0)
  const placed: NamePlace[] = []
  const fromTheFront = names.map((_, index) => index).sort((a, b) => names[b].y - names[a].y)
  for (const index of fromTheFront) {
    const name = { ...names[index] }
    let inTheWay: NamePlace | undefined
    while ((inTheWay = placed.find((other) => cover(name, other)))) {
      name.y = inTheWay.y - inTheWay.height
    }
    placed.push(name)
    lifts[index] = names[index].y - name.y
  }
  return lifts
}

function cover(one: NamePlace, other: NamePlace) {
  return (
    Math.abs(one.x - other.x) < (one.width + other.width) / 2 &&
    one.y > other.y - other.height &&
    other.y > one.y - one.height
  )
}
