// The same ways as on the server: distance of each place to the goal over free places, steps
// down, left, right, up, preferred in that order. Only for the preview on the phone; whether a
// building may stand is decided by the server.

export const ROWS = 14

export function gateOf(width: number) {
  return Math.floor(width / 2)
}

export function goalOf(width: number) {
  return (ROWS - 1) * width + Math.floor(width / 2)
}

function neighbours(width: number, place: number) {
  const row = Math.floor(place / width)
  const column = place % width
  const found: number[] = []
  if (row < ROWS - 1) found.push(place + width)
  if (column > 0) found.push(place - 1)
  if (column < width - 1) found.push(place + 1)
  if (row > 0) found.push(place - width)
  return found
}

export function distances(width: number, blocked: ReadonlySet<number>) {
  const distance = new Array<number>(width * ROWS).fill(-1)
  const goal = goalOf(width)
  distance[goal] = 0
  const queue = [goal]
  for (let index = 0; index < queue.length; index++) {
    const place = queue[index]
    for (const next of neighbours(width, place)) {
      if (distance[next] === -1 && !blocked.has(next)) {
        distance[next] = distance[place] + 1
        queue.push(next)
      }
    }
  }
  return distance
}

/** The way from the gate to the goal, both included, or null when it is closed. */
export function wayFrom(width: number, distance: number[], from = gateOf(width)) {
  if (distance[from] === -1) return null
  const way = [from]
  let place = from
  while (distance[place] > 0) {
    const here = distance[place]
    const next = neighbours(width, place).find((candidate) => distance[candidate] === here - 1)
    if (next === undefined) break
    way.push(next)
    place = next
  }
  return way
}

export type Preview = { way: number[] | null; longerBy: number }

/** What the way looks like with a new building on a place. */
export function previewOf(
  width: number,
  blocked: ReadonlySet<number>,
  monsterPlaces: number[],
  place: number,
): Preview {
  const before = wayFrom(width, distances(width, blocked))
  const withBuilding = new Set(blocked)
  withBuilding.add(place)
  const distance = distances(width, withBuilding)
  const way = wayFrom(width, distance)
  const monstersFree = monsterPlaces.every((monster) => distance[monster] !== -1)
  if (way === null || !monstersFree) {
    return { way: null, longerBy: 0 }
  }
  return { way, longerBy: way.length - (before?.length ?? way.length) }
}

export function placeName(width: number, place: number) {
  return `Spalte ${(place % width) + 1}, Reihe ${Math.floor(place / width) + 1}`
}
