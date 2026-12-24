import { expect, it } from 'vitest'
import serverMuseum from '../../../../../server/src/main/resources/museum/museum.json?raw'
import valuesFile from '../../../../../server/src/test/resources/museum/values.json?raw'
import { EXHIBIT_ART, PICTURE_KINDS } from '@/looks/museumNight/museumArt'
import { SNEAKING } from '@/looks/museumNight/palette'
import { CELL, LIGHT_PICTURE, cameraLight, paintLight, reaches, torchLight } from './light'
import museumFile from './museum.json?raw'
import { MUSEUM, PACE_OF_A_GUARD, PICTURE_REACH, paceOfASneaker, roomOf } from './museum'

const values = JSON.parse(valuesFile)

it('has the same building as the server', () => {
  expect(museumFile).toBe(serverMuseum)
})

it('walks and reaches as far as on the server', () => {
  expect(PACE_OF_A_GUARD).toBe(values.guardPace)
  values.sneakerPaces.forEach((pace: number, carries: number) =>
    expect(paceOfASneaker(carries)).toBeCloseTo(pace, 9),
  )
  expect(PICTURE_REACH).toBe(values.pictureReach)
})

it('draws a little less light than the server counts', () => {
  const camera = cameraLight({ x: 0, y: 0 }, 0)
  expect(camera.reach).toBe(values.camera.reach - 4)
  expect(camera.halfAngle).toBeCloseTo(values.camera.halfAngle - 0.02)

  values.torch.reaches.forEach((reach: number, index: number) => {
    const torch = torchLight({ x: 0, y: 0 }, 0, index + 1)
    expect(torch.reach).toBe(reach - 4)
    expect(torch.halfAngle).toBeCloseTo(values.torch.halfAngle - 0.02)
    expect(torch.glow).toBe(values.torch.glow)
  })
})

it('has a drawing for every exhibit and every picture', () => {
  expect(MUSEUM.exhibits.filter(({ kind }) => !(kind in EXHIBIT_ART))).toEqual([])
  expect(MUSEUM.places.filter(({ picture }) => !PICTURE_KINDS.includes(picture))).toEqual([])
})

it.each(Object.entries(EXHIBIT_ART))('draws the %s inside its picture', (_kind, art) => {
  const outside: number[][] = []
  art.draw((x, y, width, height) => {
    const inside =
      x >= -art.width / 2 && x + width <= art.width / 2 && y >= -art.height && y + height <= 0
    if (!inside) {
      outside.push([x, y, width, height])
    }
  }, '')
  expect(outside).toEqual([])
})

it('names the room of a camera', () => {
  expect(MUSEUM.cameras.map((_, number) => roomOf({ number, angle: 0, by: null }).name)).toEqual([
    'Saal der Sonne',
    'Saal der Krone',
    'Kleiner Saal',
    'Saal der Ritter',
    'Saal der Vasen',
  ])
})

it('shines through a doorway but not through a wall', () => {
  // In the middle of the upper left room, towards the room beside it.
  const throughTheDoor = torchLight({ x: 190, y: 150 }, 0, 1)
  const againstTheWall = torchLight({ x: 190, y: 200 }, 0, 1)

  expect(reaches(throughTheDoor, 300, 150)).toBe(true)
  expect(reaches(againstTheWall, 230, 200)).toBe(true)
  expect(reaches(againstTheWall, 300, 200)).toBe(false)
  expect(reaches(throughTheDoor, 100, 150)).toBe(false)
})

it('lights the wall with the pictures above a lit floor', () => {
  const data = new Uint8ClampedArray(LIGHT_PICTURE.width * LIGHT_PICTURE.height * 4)
  paintLight(data, [torchLight({ x: 85, y: 90 }, -Math.PI / 2, 1)], SNEAKING)
  const at = (x: number, y: number) => {
    const cell = Math.floor(y / CELL) * LIGHT_PICTURE.width + Math.floor(x / CELL)
    return [...data.slice(cell * 4, cell * 4 + 4)]
  }

  expect(at(85, 20)).toEqual(SNEAKING.torch)
  expect(at(85, 60)).toEqual(SNEAKING.torch)
  expect(at(85, 200)).toEqual(SNEAKING.night)
  expect(at(440, 20)).toEqual(SNEAKING.night)
})
