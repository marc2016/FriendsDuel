import { expect, test, type Page } from '@playwright/test'
import { closeOpenDevices, openRoom, phone, roomCode } from './lobby'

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
