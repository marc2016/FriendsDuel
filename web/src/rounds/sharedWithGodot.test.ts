import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import grid from '@/rounds/mapPin/germanyGrid.json'

// Godot cannot read the files of the page, so stage3d/ has its own copies.
const read = (file: string) =>
  JSON.parse(readFileSync(`${process.cwd()}/../stage3d/games/${file}`, 'utf8'))

test('Godot has the same map of Germany', () => {
  expect(read('map_pin/germany_grid.json')).toEqual(grid)
})

test('Godot has the same pictures on the cards of the timeline', () => {
  const pictures = import.meta.glob<string>('./timeline/cards/*.svg', {
    query: '?raw',
    import: 'default',
    eager: true,
  })
  const drawn = Object.entries(pictures).map(([file, svg]) => [
    file.slice('./timeline/cards/'.length, -'.svg'.length),
    [
      ...svg.matchAll(/<rect x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)" fill="(#\w+)"\/>/g),
    ].map(([, x, y, width, height, colour]) => [+x, +y, +width, +height, colour]),
  ])
  expect(read('timeline/card_pictures.json')).toEqual(Object.fromEntries(drawn))
})
