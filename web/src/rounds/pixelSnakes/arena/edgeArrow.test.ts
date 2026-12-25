import { edgeArrow } from './edgeArrow'

const BOX = { left: 0, top: 0, right: 200, bottom: 100 }

describe('the arrow to another snake', () => {
  it('is not there while the snake is in the picture', () => {
    expect(edgeArrow(BOX, { x: 150, y: 20 })).toBeNull()
  })

  it('stands at the edge on the way to the snake', () => {
    expect(edgeArrow(BOX, { x: 500, y: 50 })).toEqual({ x: 200, y: 50, angle: 0 })
    expect(edgeArrow(BOX, { x: 100, y: -300 })).toEqual({ x: 100, y: 0, angle: -Math.PI / 2 })
    expect(edgeArrow(BOX, { x: -100, y: 250 })).toMatchObject({ x: 50, y: 100 })
  })
})
