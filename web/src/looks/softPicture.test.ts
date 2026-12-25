import { softPictureOf } from './softPicture'

const PIXELS = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 2" shape-rendering="crispEdges">
  <rect x="0" y="0" width="3" height="1" fill="#ffd23f"/>
  <rect x="1" y="1" width="1" height="1" fill="#0b0716"/>
</svg>`

describe('softPictureOf', () => {
  it('draws one round shape for each colour of a pixel picture and leaves the rest clear', () => {
    const soft = softPictureOf(PIXELS)

    expect(soft).toContain('viewBox="0 0 3 2"')
    expect(soft).not.toMatch(/<rect|crispEdges/)
    expect([...soft.matchAll(/<path fill="([^"]+)"/g)].map(([, colour]) => colour)).toEqual([
      '#ffd23f',
      '#0b0716',
    ])
  })
})
