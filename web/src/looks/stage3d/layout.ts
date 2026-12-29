import type { Place, StageLayout } from '@/looks/stage3d/stageState'

/** Where an element is, as parts of the canvas; nothing for one that is not shown. */
export function placeIn(canvas: DOMRect, element: Element | null): Place | undefined {
  const box = element?.getBoundingClientRect()
  if (!box || box.width === 0 || box.height === 0) return undefined
  return partOf(box, canvas)
}

/**
 * Where the page has the wall and the teams. The style sheets fit them to every television, laptop
 * and full screen; the 3D studio puts its own ones exactly there. The elements say with
 * `data-stage-part` what they are. A game marks with `data-stage-spot` the controls and pictures inside
 * the wall that Godot has to draw exactly where the page has them, see `GameBoard.spot`.
 */
export function layoutOf(stage: Element, canvas: DOMRect): StageLayout {
  const placeOf = (part: string) =>
    placeIn(canvas, stage.querySelector(`[data-stage-part='${part}']`))
  const spots: StageLayout['spots'] = {}
  stage.querySelectorAll<HTMLElement>('[data-stage-spot]').forEach((element) => {
    const place = placeIn(canvas, element)
    if (place) spots[element.dataset.stageSpot!] = place
  })
  return {
    width: canvas.width,
    height: canvas.height,
    wall: placeOf('wall'),
    teams: { RED: placeOf('RED'), BLUE: placeOf('BLUE') },
    host: placeOf('host'),
    spots,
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
