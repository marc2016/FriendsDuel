import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { expect, test } from 'vitest'

// Godot cannot read the files of the page, so stage3d/ has its own copies.
const ofGodot = (file: string) => json(`../stage3d/games/${file}`)
const pathTo = (file: string) => fileURLToPath(new URL(file, import.meta.url))
const json = (file: string) => JSON.parse(readFileSync(pathTo(file), 'utf8'))
const CARDS = './src/rounds/timeline/cards'

test('Godot has the same map of Germany', () => {
  expect(ofGodot('map_pin/germany_grid.json')).toEqual(json('./src/rounds/mapPin/germanyGrid.json'))
})

test('Godot has the same pictures on the cards of the timeline', () => {
  const drawn = readdirSync(pathTo(CARDS)).map((file) => [
    file.replace('.svg', ''),
    [
      ...readFileSync(pathTo(`${CARDS}/${file}`), 'utf8').matchAll(
        /<rect x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)" fill="(#\w+)"\/>/g,
      ),
    ].map(([, x, y, width, height, colour]) => [+x, +y, +width, +height, colour]),
  ])
  expect(ofGodot('timeline/card_pictures.json')).toEqual(Object.fromEntries(drawn))
})
