import type { Place, StageLayout } from '@/looks/stage3d/stageState'

/**
 * Where the page has the wall and the teams. The style sheets fit them to every television, laptop
 * and full screen; the 3D studio puts its own ones exactly there. The elements say with
 * `data-stage-part` what they are.
 */
export function layoutOf(stage: Element, canvas: DOMRect): StageLayout {
  const placeOf = (part: string): Place | undefined => {
    const box = stage.querySelector(`[data-stage-part='${part}']`)?.getBoundingClientRect()
    if (!box || box.width === 0 || box.height === 0) return undefined
    return partOf(box, canvas)
  }
  return {
    width: canvas.width,
    height: canvas.height,
    wall: placeOf('wall'),
    teams: { RED: placeOf('RED'), BLUE: placeOf('BLUE') },
    host: placeOf('host'),
  }
}

/** The place of a box as parts of the canvas. */
export function partOf(box: DOMRect, canvas: DOMRect): Place {
  return [
    rounded((box.left - canvas.left) / canvas.width),
    rounded((box.top - canvas.top) / canvas.height),
    rounded(box.width / canvas.width),
    rounded(box.height / canvas.height),
  ]
}

// Less than a pixel, so that nothing is built anew without need.
function rounded(part: number) {
  return Math.round(part * 10_000) / 10_000
}
