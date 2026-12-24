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
  startEvening,
  watchOn,
} from './lobby'

test.afterEach(closeOpenDevices)

const COMPUTER = { viewport: { width: 1280, height: 800 } }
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

test('a phone steers with the stick and a computer with the keys, crashed snakes come back, and there are points', async ({
  browser,
}) => {
  test.setTimeout(180_000)
  const anna = await (await device(browser)).newPage()
  const ben = await (await device(browser, COMPUTER)).newPage()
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
  await addPixelSnakes(anna, 60)
  await startEvening(anna)

  const stick = anna.getByTestId('stick')
  await expect(stick).toBeInViewport({ ratio: 1, timeout: 15_000 })
  await expect(anna.getByRole('button', { name: 'Hoch' })).toBeHidden()
  await expect(anna.getByTestId('name-Anna')).toHaveText('Du')
  await shot(anna, 'phone-pixel-snakes-countdown')
  await expect(screen.getByRole('img', { name: /^Spielfeld/ })).toBeVisible()
  const rows = screen.getByRole('list', { name: 'Schlangen nach Länge' }).getByRole('listitem')
  await expect(rows).toHaveCount(4)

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
  await shot(ben, 'desktop-pixel-snakes')

  // Going straight on, Anna's snake reaches the wall, waits and comes back.
  await expect(anna.getByText(/^Neustart in \d Sekunden?$/)).toBeVisible({ timeout: 20_000 })
  await shot(anna, 'phone-pixel-snakes-restart')

  // She already holds the stick down when it comes back in the top left corner, so it turns down.
  const { x, y, width, height } = (await stick.boundingBox())!
  await anna.mouse.move(x + width / 2, y + height / 2)
  await anna.mouse.down()
  await anna.mouse.move(x + width / 2, y + height - 10)
  const annasHead = anna.getByTestId('own-head').locator('rect').first()
  await expect
    .poll(async () => Number(await annasHead.getAttribute('y', { timeout: 500 }).catch(() => 0)), {
      timeout: 10_000,
    })
    .toBeGreaterThan(25)
  await shot(anna, 'phone-pixel-snakes')
  await anna.mouse.up()

  await expect(anna.getByRole('region', { name: 'Ergebnis' })).toBeVisible({ timeout: 90_000 })
  await expect(screen.getByRole('region', { name: 'Ergebnis' })).toContainText(
    /gewinnt|Unentschieden/,
  )
  await shot(screen, 'tv-pixel-snakes-result')
  await expect(scoreboardOf(anna)).toContainText(/\d/, { timeout: 30_000 })
})
