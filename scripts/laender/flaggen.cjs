/**
 * Draws the flags of the countries in "Ländersache" as small pixel pictures.
 *
 *   node scripts/laender/flaggen.cjs <folder flags/4x3 of the npm package flag-icons, MIT licence>
 *
 * Needs Playwright with Chromium. Each flag is a list of colours and one character per pixel, a dot where
 * the flag has no cloth.
 */
const { readFileSync, writeFileSync } = require('node:fs')
const { join } = require('node:path')
const { chromium } = require('playwright')

const COLUMNS = 24, ROWS = 18, COLOURS = 12
const codes = readFileSync(join(__dirname, 'laender.txt'), 'utf8').split('\n').filter((l) => l && l[0] !== '#').map((l) => l.split('|')[0])

;(async () => {
  const browser = await chromium.launch()
  const page = await browser.newPage()
  const flags = {}
  for (const code of codes) {
    const svg = readFileSync(join(process.argv[2], code.toLowerCase() + '.svg'), 'base64')
    flags[code] = await page.evaluate(async ([svg, COLUMNS, ROWS, COLOURS]) => {
      const image = new Image()
      image.src = 'data:image/svg+xml;base64,' + svg
      await image.decode()
      const N = 10, canvas = document.createElement('canvas')
      canvas.width = COLUMNS * N; canvas.height = ROWS * N
      const x = canvas.getContext('2d', { willReadFrequently: true })
      x.drawImage(image, 0, 0, canvas.width, canvas.height)
      // Every pixel takes the colour most of its area has, so that edges stay crisp.
      const round = (v) => Math.round(v / 24) * 24
      const pixels = []
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLUMNS; c++) {
        const { data } = x.getImageData(c * N, r * N, N, N), votes = new Map()
        for (let i = 0; i < data.length; i += 4) {
          const key = [data[i], data[i + 1], data[i + 2]].map(round).join()
          const seen = votes.get(key) ?? [0, 0, 0, 0]
          votes.set(key, [seen[0] + 1, seen[1] + data[i], seen[2] + data[i + 1], seen[3] + data[i + 2]])
        }
        const clear = data.filter((v, i) => i % 4 === 3 && v < 128).length
        if (clear > (N * N) / 2) { pixels.push(null); continue }
        const [n, ...sum] = [...votes.values()].sort((a, b) => b[0] - a[0])[0]
        pixels.push(sum.map((s) => Math.round(s / n)))
      }
      const counts = new Map()
      const near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
      const palette = []
      for (const p of pixels.filter(Boolean)) counts.set(p.join(), (counts.get(p.join()) ?? 0) + 1)
      for (const [key] of [...counts].sort((a, b) => b[1] - a[1])) {
        const colour = key.split(',').map(Number)
        if (palette.length < COLOURS && palette.every((p) => near(p, colour) > 40)) palette.push(colour)
      }
      const nearest = (p) => palette.reduce((best, q, i) => (near(p, q) < near(p, palette[best]) ? i : best), 0)
      return {
        colours: palette.map((p) => '#' + p.map((v) => v.toString(16).padStart(2, '0')).join('')),
        pixels: pixels.map((p) => (p ? nearest(p).toString(36) : '.')).join(''),
      }
    }, [svg, COLUMNS, ROWS, COLOURS])
  }
  await browser.close()
  const file = join(__dirname, '../../server/src/main/resources/countries/flags.json')
  writeFileSync(file, '{\n' + Object.entries(flags).map(([k, v]) => `"${k}": ${JSON.stringify(v)}`).join(',\n') + '\n}\n')
  console.log(codes.length, 'Flaggen')
})()
