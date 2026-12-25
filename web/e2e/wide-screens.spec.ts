import { expect, test, type Page } from '@playwright/test'
import { overlappingPiecesOn } from './helpers'
import {
  closeOpenDevices,
  closeSettings,
  followInvitation,
  joinRoom,
  openRoom,
  openSettings,
  phone,
  roomCode,
  startEvening,
} from './lobby'

test.afterEach(closeOpenDevices)

// Every screen that is not a phone gets the wide layout, from 768 px on (issue 178): a tablet, a
// laptop with display scaling or a browser window that is not maximised.
const TABLET = { viewport: { width: 820, height: 1180 } }
const SMALL_LAPTOP = { viewport: { width: 1280, height: 720 } }

async function verticalOverflowOf(page: Page) {
  return page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight)
}

function boxOf(page: Page, role: 'form' | 'region', name: string) {
  return page.getByRole(role, { name, exact: true }).boundingBox()
}

test('the start page of a tablet puts the room code and a new room side by side', async ({
  browser,
}) => {
  const page = await phone(browser, TABLET)
  await page.goto('/')
  const code = (await boxOf(page, 'form', 'Mit Code beitreten'))!
  const newRoom = (await page.getByRole('button', { name: 'Raum eröffnen' }).boundingBox())!
  expect(newRoom.x).toBeGreaterThanOrEqual(code.x + code.width)
})

test('the start page and the lobby fit a small laptop without scrolling', async ({ browser }) => {
  const page = await phone(browser, SMALL_LAPTOP)
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Raum eröffnen' })).toBeVisible()
  await expect.poll(() => verticalOverflowOf(page)).toBeLessThanOrEqual(0)

  await openRoom(page, 'Anna', 'Rot')
  await expect(roomCode(page)).toBeVisible()
  await expect.poll(() => verticalOverflowOf(page)).toBeLessThanOrEqual(0)
  await expect(page.getByRole('button', { name: 'Abend starten' })).toBeInViewport()
})

test('a phone keeps the start page in one column', async ({ browser }) => {
  const page = await phone(browser, { viewport: { width: 390, height: 844 } })
  await page.goto('/')
  const code = (await boxOf(page, 'form', 'Mit Code beitreten'))!
  const newRoom = (await page.getByRole('button', { name: 'Raum eröffnen' }).boundingBox())!
  expect(newRoom.y).toBeGreaterThanOrEqual(code.y + code.height)
})

const UPRIGHT = [
  { width: 768, height: 1024 },
  { width: 820, height: 1180 },
  { width: 1024, height: 1366 },
]

test('an upright tablet gives a playing field the full width, with both teams and the controls below it', async ({
  browser,
}) => {
  test.setTimeout(90_000)
  const touch = { ...TABLET, hasTouch: true, isMobile: true }
  const anna = await phone(browser, touch)
  await openRoom(anna, 'Anna', 'Rot')
  const ben = await phone(browser, touch)
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Maximilian-Alexander', 'Blau')
  const menu = await openSettings(anna, 'Playlist')
  await menu.getByRole('button', { name: 'Pixel-Rennen hinzufügen' }).click()
  await expect(menu.getByRole('listitem')).toHaveCount(1)
  await closeSettings(anna)
  await startEvening(anna)

  // Anna has the buttons of the room admin in the bar as well.
  for (const page of [anna, ben]) {
    await expect(page.getByRole('button', { name: 'Nach links lenken' })).toBeVisible({
      timeout: 15_000,
    })
    for (const size of UPRIGHT) {
      const where = `${size.width} × ${size.height}`
      await page.setViewportSize(size)
      await expect.poll(() => verticalOverflowOf(page), where).toBeLessThanOrEqual(0)
      await expect.poll(() => overlappingPiecesOn(page), where).toEqual([])
      // The wall may still be growing to its size as the round begins.
      await expect
        .poll(async () => (await boxOf(page, 'region', 'Runde'))!.width, where)
        .toBeGreaterThan(size.width * 0.8)
      const wall = (await boxOf(page, 'region', 'Runde'))!
      const teams = (await page.getByRole('region', { name: 'Team Rot' }).boundingBox())!
      expect(teams.y, where).toBeGreaterThanOrEqual(wall.y + wall.height)
    }
  }
})
