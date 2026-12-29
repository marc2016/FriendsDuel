import { expect, test } from 'vitest'
import { layoutOf } from '@/looks/stage3d/layout'

function at(element: Element, left: number, top: number, width: number, height: number) {
  element.getBoundingClientRect = () => new DOMRect(left, top, width, height)
}

test('measures the wall and what a game has marked on it, as parts of the canvas', () => {
  const stage = document.createElement('div')
  stage.innerHTML = `
    <div data-stage-part="wall">
      <button data-stage-spot="pad-RED"></button>
      <button data-stage-spot="hidden"></button>
    </div>`
  at(stage.querySelector('[data-stage-part]')!, 200, 0, 600, 400)
  at(stage.querySelector('[data-stage-spot="pad-RED"]')!, 300, 100, 50, 50)

  const layout = layoutOf(stage, new DOMRect(0, 0, 1000, 500))

  expect(layout.wall).toEqual([0.2, 0, 0.6, 0.8])
  expect(layout.spots).toEqual({ 'pad-RED': [0.3, 0.2, 0.05, 0.1] })
})
