import { expect, test, type Page } from '@playwright/test'
import {
  chooseLook,
  closeOpenDevices,
  closeSettings,
  device,
  entrySettingsOf,
  openRoom,
  openSettings,
  startEvening,
  watchOn,
} from './lobby'

// The export of stage3d/ has to be there: npm run stage3d.
test.afterEach(closeOpenDevices)

const TELEVISION = { viewport: { width: 1920, height: 1080 } }
const LAPTOP = { viewport: { width: 1366, height: 768 } }
/** A folder for pictures of all games. Without it only two games are played, to save time. */
const SHOTS = process.env.SHOW3D_FIELDS_SHOTS

// Software graphics draw slowly, and the engine compiles first.
const ENGINE_START = { timeout: 60_000 }

type Field = { name: string; settings: Record<string, string>; always?: true }

const FIELDS: Field[] = [
  { name: 'Sockenjagd', settings: { 'Zeit (Sekunden)': '30' }, always: true },
  { name: 'Nacht im Museum', settings: { 'Zeit je Hälfte (Sekunden)': '30' }, always: true },
  {
    name: 'Versteckspiel',
    settings: { 'Verstecken (Sekunden)': '15', 'Suchen (Sekunden)': '30' },
  },
  { name: 'Alien-Alarm', settings: { 'Zeit je Hälfte (Sekunden)': '30' } },
  { name: 'Schneeballschlacht', settings: { 'Zeit (Sekunden)': '30' } },
  { name: 'Pixel-Schlangen', settings: { 'Spieldauer (Sekunden)': '60' } },
  { name: 'Pixel-Rennen', settings: { Rennrunden: '1' } },
]

const drawnByGodot = (page: Page) => page.locator("html[data-stage3d-wall='godot']")
const fieldOf = (page: Page) => page.locator("[data-stage-part='wall']").getByRole('img').first()

for (const { name, settings } of FIELDS.filter(({ always }) => always || SHOTS)) {
  test(`${name} is played in 3D on television and computer`, async ({ browser }) => {
    test.setTimeout(300_000)
    const anna = await (await device(browser, LAPTOP)).newPage()
    const screen = await (await device(browser, TELEVISION)).newPage()
    const errors: string[] = []
    for (const page of [anna, screen]) {
      page.on('pageerror', (error) => errors.push(String(error)))
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text())
      })
    }
    const shot = async (page: Page, moment: string) => {
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}-${moment}.png` })
    }
    await openRoom(anna, 'Anna', 'Rot')
    const players = await openSettings(anna, 'Spieler')
    for (let bots = 1; bots <= 3; bots += 1) {
      await players.getByRole('button', { name: 'Bot hinzufügen' }).click()
      await expect(players.getByText(/^Bot · /)).toHaveCount(bots)
    }
    await closeSettings(anna)
    await watchOn(screen, anna)
    const menu = await openSettings(anna, 'Playlist')
    await menu.getByRole('button', { name: `${name} hinzufügen` }).click()
    await expect(menu.getByRole('listitem')).toHaveCount(1)
    const round = await entrySettingsOf(anna, 0)
    for (const [label, value] of Object.entries(settings)) {
      await round.getByLabel(label).fill(value)
    }
    await closeSettings(anna)
    await chooseLook(anna, '3D-Show')
    await startEvening(anna)

    for (const page of [anna, screen]) {
      await expect(drawnByGodot(page)).toBeVisible(ENGINE_START)
      await expect(fieldOf(page)).toBeVisible({ timeout: 30_000 })
      // Phaser would draw into a canvas in the field; the one of Godot lies behind the page.
      await expect(fieldOf(page).getByText(/wird geladen/)).toHaveCount(0)
      await expect(fieldOf(page).locator('canvas')).toHaveCount(0)
    }
    await anna.keyboard.down('ArrowRight')
    for (const moment of SHOTS ? [1, 2, 3] : [1]) {
      await anna.waitForTimeout(SHOTS ? 6_000 : 1_000)
      await shot(screen, `tv-${moment}`)
      await shot(anna, `pc-${moment}`)
    }
    await anna.keyboard.up('ArrowRight')

    const result = screen.getByRole('region', { name: 'Ergebnis' })
    await expect(result).toBeVisible({ timeout: 150_000 })
    await expect(drawnByGodot(screen)).toBeVisible()
    await screen.waitForTimeout(1_000)
    await shot(screen, 'tv-result')
    await shot(anna, 'pc-result')
    expect(errors).toEqual([])
  })
}
