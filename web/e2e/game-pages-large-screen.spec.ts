import { expect, test, type Page } from '@playwright/test'
import {
  closeOpenDevices,
  closeSettings,
  followInvitation,
  joinRoom,
  openRoom,
  openSettings,
  phone,
  playersIn,
  roundStartBandOf,
  startEvening,
} from './lobby'

test.afterEach(closeOpenDevices)

// A small laptop: the smallest large screen the game pages have to fit on without scrolling (#98).
const LAPTOP = { viewport: { width: 1366, height: 768 } }

// The games with the tallest pages for the room admin.
const GAMES = ['Turmverteidigung', 'Stadt, Land, Fluss', 'Umfragebrett']

async function startEveningOf(game: string, anna: Page, ben: Page) {
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  const menu = await openSettings(anna, 'Playlist')
  await menu.getByRole('button', { name: `${game} hinzufügen` }).click()
  await expect(menu.getByRole('listitem')).toHaveCount(1)
  await closeSettings(anna)
  await startEvening(anna)
  await expect(anna.getByText(/^Runde 1 von 1/)).toBeVisible()
  await expect(roundStartBandOf(anna)).toHaveCount(0, { timeout: 10_000 })
}

function boxOf(page: Page, name: string) {
  return page.getByRole('region', { name, exact: true }).boundingBox()
}

for (const game of GAMES) {
  test(`the room admin plays ${game} on a laptop without scrolling`, async ({ browser }) => {
    const anna = await phone(browser, LAPTOP)
    const ben = await phone(browser)
    await startEveningOf(game, anna, ben)

    await expect
      .poll(() => anna.evaluate(() => document.documentElement.scrollHeight - window.innerHeight))
      .toBeLessThanOrEqual(0)
    await expect(anna.getByRole('button', { name: 'Runde überspringen' })).toBeInViewport()
    // Every game is on the wall, with the controls in the bar at the bottom (issues 214 and 215).
    const round = (await boxOf(anna, 'Runde'))!
    const bar = (await anna.getByTestId('footer-bar').boundingBox())!
    expect(bar.y).toBeGreaterThanOrEqual(round.y + round.height)
  })
}

test('a browser window of 900 px, not maximised, also shows the teams beside the playing field', async ({
  browser,
}) => {
  const anna = await phone(browser, { viewport: { width: 900, height: 800 } })
  const ben = await phone(browser)
  await startEveningOf('Turmverteidigung', anna, ben)

  const round = (await boxOf(anna, 'Runde'))!
  const red = (await boxOf(anna, 'Team Rot'))!
  const blue = (await boxOf(anna, 'Team Blau'))!
  expect(red.x + red.width).toBeLessThanOrEqual(round.x)
  expect(blue.x).toBeGreaterThanOrEqual(round.x + round.width)
  expect(Math.abs(red.y + red.height - blue.y - blue.height)).toBeLessThanOrEqual(1)
})

test('a phone keeps the game page in one column', async ({ browser }) => {
  const anna = await phone(browser, { viewport: { width: 390, height: 844 } })
  const ben = await phone(browser)
  await startEveningOf('Umfragebrett', anna, ben)

  const round = (await boxOf(anna, 'Runde'))!
  const input = (await boxOf(anna, 'Eingabe'))!
  expect(input.y).toBeGreaterThanOrEqual(round.y + round.height)
})
