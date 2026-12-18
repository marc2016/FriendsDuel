import { expect, test } from '@playwright/test'
import { followInvitation, joinRoom, openRoom, playersIn, playlistOf, roomCode } from './lobby'
import { expectTextContrastOfAtLeast4_5 } from './helpers'

test.use({ viewport: { width: 1600, height: 900 } })

test('on a 1600 × 900 screen the lobby puts room code, own team and other team side by side, the playlist and the actions below them, all without scrolling', async ({
  page,
  browser,
}) => {
  await openRoom(page, 'Anna', 'Rot')
  await expect(roomCode(page)).toBeVisible()
  const carla = await (await browser.newContext()).newPage()
  await followInvitation(carla, page)
  await joinRoom(carla, 'Carla', 'Blau')
  await expect(playersIn(page, 'Blau')).toHaveText(['Carla'])

  const code = (await roomCode(page).boundingBox())!
  const ownTeam = (await page.getByRole('region', { name: 'Team Rot' }).boundingBox())!
  const otherTeam = (await page.getByRole('region', { name: 'Team Blau' }).boundingBox())!
  const playlist = (await playlistOf(page).boundingBox())!
  const start = (await page.getByRole('button', { name: 'Abend starten' }).boundingBox())!

  expect(code.x + code.width).toBeLessThan(ownTeam.x)
  expect(ownTeam.x + ownTeam.width).toBeLessThan(otherTeam.x)
  expect(playlist.y).toBeGreaterThan(ownTeam.y + ownTeam.height - 1)
  expect(start.x).toBeGreaterThan(playlist.x + playlist.width)
  // The other team stands as big as the own one, not shrunk to the corner of a phone.
  expect(otherTeam.width).toBeCloseTo(ownTeam.width, -1)

  for (const name of ['Einstellungen', 'Abend starten', 'Raum verlassen']) {
    await expect(page.getByRole('button', { name })).toBeInViewport({ ratio: 1 })
  }
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(900)
  await expectTextContrastOfAtLeast4_5(page)
  await carla.context().close()
})
