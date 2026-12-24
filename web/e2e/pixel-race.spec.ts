import { expect, test, type Page } from '@playwright/test'
import {
  closeOpenDevices,
  closeSettings,
  device,
  entrySettingsOf,
  followInvitation,
  joinRoom,
  openRoom,
  openSettings,
  phone,
  playersIn,
  scoreboardOf,
  startEvening,
  watchOn,
} from './lobby'

test.afterEach(closeOpenDevices)

const TELEVISION = { viewport: { width: 1920, height: 1080 } }
const LAPTOP = { viewport: { width: 1366, height: 768 } }
const SHOTS = process.env.PIXEL_RACE_SHOTS

async function shot(page: Page, name: string) {
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` })
}

test('two players race against two bots, one with the keys and one on the phone', async ({
  browser,
}) => {
  test.setTimeout(240_000)
  const anna = await (await device(browser, LAPTOP)).newPage()
  const ben = await phone(browser)
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await watchOn(screen, anna)
  const players = await openSettings(anna, 'Spieler')
  for (let bot = 0; bot < 2; bot += 1) {
    await players.getByRole('button', { name: 'Bot hinzufügen' }).click()
    await expect(players.getByText(/^Bot · /)).toHaveCount(bot + 1)
  }
  await closeSettings(anna)
  const menu = await openSettings(anna, 'Playlist')
  await menu.getByRole('button', { name: 'Pixel-Rennen hinzufügen' }).click()
  await expect(menu.getByRole('listitem')).toHaveCount(1)
  const round = await entrySettingsOf(anna, 0)
  await round.getByLabel('Rennrunden').fill('1')
  await round.getByLabel('Strecke').selectOption('Waldsee')
  await closeSettings(anna)
  await startEvening(anna)

  await expect(screen.getByText('Gleich geht es los!')).toBeVisible({ timeout: 20_000 })
  await expect(screen.locator('canvas').first()).toBeVisible()
  await expect(screen.getByRole('status').filter({ hasText: /^[321]$/ })).toBeVisible()
  await shot(screen, 'tv-start')
  await shot(anna, 'desktop-start')
  await expect(anna.getByText(/^Platz \d$/)).toBeVisible({ timeout: 20_000 })
  await expect(ben.getByText('Letzte Runde!')).toBeVisible()
  await expect(ben.getByRole('img', { name: 'Die Strecke um dein Auto' })).toBeVisible()
  await expect(anna.getByRole('img', { name: 'Die Rennstrecke' })).toBeVisible()

  // Turning all the way round shows that the steering of both reaches the server.
  await anna.keyboard.down('ArrowLeft')
  await ben.waitForTimeout(3_500)
  await Promise.all([shot(screen, 'tv-race'), shot(ben, 'phone-race'), shot(anna, 'desktop-race')])
  await expect(anna.getByText('Falsche Richtung!')).toBeVisible({ timeout: 10_000 })
  await anna.keyboard.up('ArrowLeft')
  const right = await ben.getByRole('button', { name: 'Nach rechts lenken' }).boundingBox()
  await ben.mouse.move(right!.x + right!.width / 2, right!.y + right!.height / 2)
  await ben.mouse.down()
  await expect(ben.getByText('Falsche Richtung!')).toBeVisible({ timeout: 10_000 })
  await ben.mouse.up()

  // The bots finish, and twenty seconds later the race is over for everybody.
  await expect(screen.getByText(/ ist im Ziel!$/)).toBeVisible({ timeout: 60_000 })
  await shot(screen, 'tv-finish')
  const result = screen.getByRole('region', { name: 'Ergebnis' })
  await expect(result.getByRole('listitem')).toHaveCount(4, { timeout: 30_000 })
  await expect(result).toContainText('Durchschnitt:')
  await shot(screen, 'tv-result')
  await shot(ben, 'phone-result')
  await expect(scoreboardOf(anna)).toContainText(/[1-9]/, { timeout: 30_000 })
})
