import { expect, test } from '@playwright/test'
import { followInvitation, joinRoom, openRoom, playersIn, playlistOf, roomCode } from './lobby'
import { expectTextContrastOfAtLeast4_5 } from './helpers'

test.use({ viewport: { width: 1600, height: 900 } })

test('on a 1600 × 900 screen the lobby has the games on the wall, red on the left and blue on the right below it, and the buttons and the room code in the bar at the bottom, all without scrolling', async ({
  page,
  browser,
}) => {
  await openRoom(page, 'Anna', 'Blau')
  await expect(roomCode(page)).toBeVisible()
  const carla = await (await browser.newContext()).newPage()
  await followInvitation(carla, page)
  await joinRoom(carla, 'Carla', 'Rot')
  await expect(playersIn(page, 'Rot')).toHaveText(['Carla'])

  const code = (await roomCode(page).boundingBox())!
  const red = (await page.getByRole('region', { name: 'Team Rot' }).boundingBox())!
  const blue = (await page.getByRole('region', { name: 'Team Blau' }).boundingBox())!
  const playlist = (await playlistOf(page).boundingBox())!
  const start = (await page.getByRole('button', { name: 'Abend starten' }).boundingBox())!

  expect(red.x + red.width).toBeLessThan(blue.x)
  expect(blue.width).toBeCloseTo(red.width, -1)
  expect(playlist.y + playlist.height).toBeLessThan(red.y)
  expect(start.y).toBeGreaterThan(red.y + red.height)
  expect(code.x).toBeGreaterThan(start.x + start.width)
  expect(code.y).toBeGreaterThan(blue.y + blue.height)

  for (const name of ['Einstellungen', 'Abend starten', 'Raum verlassen']) {
    await expect(page.getByRole('button', { name })).toBeInViewport({ ratio: 1 })
  }
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(900)
  await expectTextContrastOfAtLeast4_5(page)
  await carla.context().close()
})
