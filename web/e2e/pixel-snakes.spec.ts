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
  scoreboardOf,
  showSettingsSection,
  watchOn,
} from './lobby'

test.afterEach(closeOpenDevices)

const TELEVISION = { viewport: { width: 1920, height: 1080 } }
const SHOTS = process.env.PIXEL_SNAKES_SHOTS

async function shot(page: Page, name: string) {
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` })
}

async function addPixelSnakes(page: Page, seconds: number) {
  const menu = await openSettings(page, 'Playlist')
  const entries = menu.getByRole('listitem')
  const position = await entries.count()
  await menu.getByRole('button', { name: 'Pixel-Schlangen hinzufügen' }).click()
  await expect(entries).toHaveCount(position + 1)
  const round = await entrySettingsOf(page, position)
  await round.getByLabel('Spieldauer (Sekunden)').fill(String(seconds))
  await expect(
    (await showSettingsSection(page, 'Playlist')).getByRole('listitem').nth(position),
  ).toContainText('1:00 Min · 20 Punkte · Bonus 5')
  await closeSettings(page)
}

test('two players steer with the keyboard, crash into the wall, come back and see the points', async ({
  browser,
}) => {
  test.setTimeout(180_000)
  const anna = await (await device(browser)).newPage()
  const ben = await (await device(browser)).newPage()
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await watchOn(screen, anna)
  await addPixelSnakes(anna, 60)
  await anna.getByRole('button', { name: 'Abend starten' }).click()

  const annaPad = anna.getByRole('group', { name: 'Steuerkreuz' })
  await expect(annaPad.getByRole('button', { name: 'Hoch' })).toBeVisible({ timeout: 15_000 })
  await expect(screen.getByRole('img', { name: /^Spielfeld/ })).toBeVisible()
  const rows = screen.getByRole('list', { name: 'Schlangen nach Länge' }).getByRole('listitem')
  await expect(rows).toHaveCount(2)

  // Ben turns up and then left with the keys; the pad marks each turn.
  await expect(ben.getByRole('button', { name: 'Links' })).toBeEnabled({ timeout: 10_000 })
  await ben.keyboard.press('w')
  await expect(
    ben.getByRole('group', { name: 'Steuerkreuz' }).getByRole('button', { pressed: true }),
  ).toHaveAccessibleName('Hoch')
  await ben.keyboard.press('ArrowLeft')
  await expect(
    ben.getByRole('group', { name: 'Steuerkreuz' }).getByRole('button', { pressed: true }),
  ).toHaveAccessibleName('Links')
  await expect(screen.getByText("Gleich geht's los")).toBeHidden({ timeout: 10_000 })
  if (SHOTS) await screen.waitForTimeout(1_500)
  await shot(screen, 'tv-pixel-snakes')
  await shot(ben, 'phone-pixel-snakes')

  // Going straight on, Anna's snake reaches the wall, waits and comes back.
  await expect(anna.getByText(/^Neustart in \d Sekunden?$/)).toBeVisible({ timeout: 20_000 })
  await expect(annaPad.getByRole('button', { name: 'Hoch' })).toBeDisabled()
  await shot(anna, 'phone-pixel-snakes-restart')
  await expect(annaPad.getByRole('button', { name: 'Hoch' })).toBeEnabled({ timeout: 10_000 })
  await expect(anna.getByText('Länge 3')).toBeVisible()

  await expect(anna.getByRole('region', { name: 'Ergebnis' })).toBeVisible({ timeout: 90_000 })
  await expect(screen.getByRole('region', { name: 'Ergebnis' })).toContainText(
    /gewinnt|Unentschieden/,
  )
  await shot(screen, 'tv-pixel-snakes-result')
  await expect(scoreboardOf(anna)).toContainText(/\d/, { timeout: 30_000 })
})
