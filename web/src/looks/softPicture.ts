import { pathAround } from './softPath'
import { outlinesOf } from './softPixels'

/** A picture that is an SVG of coloured squares, drawn again with one round shape per colour. */
export function softPictureOf(source: string) {
  const [, width, height] = source.match(/viewBox="0 0 (\d+) (\d+)"/)!.map(Number)
  const colours: string[] = []
  const cells = new Array<number>(width * height).fill(-1)
  for (const [, attributes] of source.matchAll(/<rect ([^>]*?)\/?>/g)) {
    const read = (name: string) => attributes.match(new RegExp(`\\b${name}="([^"]*)"`))![1]
    const [left, top, wide, high] = ['x', 'y', 'width', 'height'].map((name) => Number(read(name)))
    const colour = read('fill')
    if (!colours.includes(colour)) colours.push(colour)
    for (let y = top; y < top + high; y += 1) {
      cells.fill(colours.indexOf(colour), y * width + left, y * width + left + wide)
    }
  }
  const outlines = outlinesOf({ data: cells, width, height })
  // A thin line around each shape covers the seams between two of them.
  const shapes = colours.map(
    (colour, index) =>
      `<path fill="${colour}" stroke="${colour}" stroke-width="0.12" d="${pathAround(outlines.get(index) ?? [])}"/>`,
  )
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">${shapes.join('')}</svg>`
}
