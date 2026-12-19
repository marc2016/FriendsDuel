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
  playersIn,
  showSettingsSection,
  watchOn,
} from './lobby'

test.afterEach(closeOpenDevices)

const TELEVISION = { viewport: { width: 1920, height: 1080 } }
const SHOTS = process.env.STACKING_TOWER_SHOTS

async function shot(page: Page, name: string) {
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` })
}

async function addStackingTower(page: Page, seconds: number) {
  const menu = await openSettings(page, 'Playlist')
  const entries = menu.getByRole('listitem')
  const position = await entries.count()
  await menu.getByRole('button', { name: 'Stapelturm hinzufügen' }).click()
  await expect(entries).toHaveCount(position + 1)
  const round = await entrySettingsOf(page, position)
  await round.getByLabel('Bauzeit (Sekunden)').fill(String(seconds))
  await expect(
    (await showSettingsSection(page, 'Playlist')).getByRole('listitem').nth(position),
  ).toContainText('0:30 Min · 20 Punkte · Bonus 5')
  await closeSettings(page)
}

test('both teams build at once, a dropped brick lands on the tower, and the higher tower wins', async ({
  browser,
}) => {
  test.setTimeout(150_000)
  const anna = await (await device(browser)).newPage()
  const carla = await (await device(browser)).newPage()
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(carla, anna)
  await joinRoom(carla, 'Carla', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Carla'])
  await watchOn(screen, anna)
  await addStackingTower(anna, 30)
  await anna.getByRole('button', { name: 'Abend starten' }).click()

  const drop = anna.getByRole('button', { name: 'Fallen lassen' })
  await expect(drop).toBeEnabled({ timeout: 20_000 })
  await expect(carla.getByRole('button', { name: 'Fallen lassen' })).toBeEnabled()
  await expect(screen.getByText('am Zug: Anna')).toBeVisible()
  await expect(screen.getByTestId('tower-RED').getByTestId('swing')).toBeVisible()
  await anna.waitForTimeout(900)
  await shot(screen, 'tv-stacking-tower')
  await shot(anna, 'phone-stacking-tower')

  // The first brick always lands: it can never be 40 units off the base.
  await drop.dispatchEvent('pointerdown')
  await expect(screen.getByText('Rot 1 Stein')).toBeVisible()
  await expect(anna.getByText('Rot · 1 Stein')).toBeVisible()
  await expect(carla.getByText('Rot · 1 Stein')).toBeVisible()
  await expect(screen.getByText('Blau 0 Steine')).toBeVisible()

  await expect(
    screen.getByRole('region', { name: 'Ergebnis' }).getByText('Team Rot gewinnt'),
  ).toBeVisible({ timeout: 45_000 })
  await shot(screen, 'tv-stacking-tower-result')
})
