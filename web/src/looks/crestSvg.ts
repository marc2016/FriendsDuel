import { CREST_GRID_WIDTH, crestRows, type CrestShape } from '@/components/crest/pixelCrest'
import { CREST_COLOURS } from '@/looks/redCarpet/crest'

// The pixel crest as a standalone SVG file in the colours of the Pixel look, one rect per run of
// cells of one tone. public/logo.svg holds the full crest with the name, public/favicon.svg the
// compact one.
export function crestSvg(shape: CrestShape): string {
  const rows = crestRows(shape)
  const rects: string[] = []
  rows.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      let width = 1
      while (x + width < row.length && row[x + width] === row[x]) width++
      const fill = CREST_COLOURS[row[x]]
      if (fill) rects.push(`  <rect x="${x}" y="${y}" width="${width}" height="1" fill="${fill}"/>`)
      x += width
    }
  })
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CREST_GRID_WIDTH} ${rows.length}" shape-rendering="crispEdges">`,
    ...rects,
    '</svg>',
    '',
  ].join('\n')
}
