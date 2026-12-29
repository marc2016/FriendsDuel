import { expect, test, type Page } from '@playwright/test'
import {
  chooseLook,
  closeOpenDevices,
  closeSettings,
  device,
  entrySettingsOf,
  openRoom,
  openSettings,
  watchOn,
} from './lobby'

// The export of stage3d/ has to be there: npm run stage3d.
test.afterEach(closeOpenDevices)

/** A folder for pictures of all games. Without it only two games are played, to save time. */
const SHOTS = process.env.SHOW3D_FIELDS_SHOTS

// Small screens where nobody looks at the pictures, because software graphics pay for every pixel.
const SMALL = { viewport: { width: 1024, height: 640 } }
const TELEVISION = SHOTS ? { viewport: { width: 1920, height: 1080 } } : SMALL
const LAPTOP = SHOTS ? { viewport: { width: 1366, height: 768 } } : SMALL

// Software graphics draw slowly, and the engine compiles first.
const ENGINE_START = { timeout: 60_000 }

type Field = { name: string; settings: Record<string, string>; always?: true }

const FIELDS: Field[] = [
  // The first one is long enough for the engine to start.
  { name: 'Sockenjagd', settings: { 'Zeit (Sekunden)': '75' }, always: true },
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

const wallOf = (page: Page) => page.locator("[data-stage-part='wall']")
const fieldOf = (page: Page) => wallOf(page).getByRole('img').first()

test('the playing fields are drawn in 3D on television and computer', async ({ browser }) => {
  const played = FIELDS.filter(({ always }) => always || SHOTS)
  test.setTimeout(120_000 + played.length * 150_000)
  const anna = await (await device(browser, LAPTOP)).newPage()
  const screen = await (await device(browser, TELEVISION)).newPage()
  const both = [screen, anna]
  const errors: string[] = []
  for (const page of both) {
    page.on('pageerror', (error) => errors.push(String(error)))
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text())
    })
  }
  const shot = async (name: string, moment: string) => {
    if (!SHOTS) return
    await Promise.all([
      screen.screenshot({ path: `${SHOTS}/${name}-tv-${moment}.png` }),
      anna.screenshot({ path: `${SHOTS}/${name}-pc-${moment}.png` }),
    ])
  }

  await openRoom(anna, 'Anna', 'Rot')
  const players = await openSettings(anna, 'Spieler')
  for (let bots = 1; bots <= 3; bots += 1) {
    await players.getByRole('button', { name: 'Bot hinzufügen' }).click()
    await expect(players.getByText(/^Bot · /)).toHaveCount(bots)
  }
  await closeSettings(anna)
  await watchOn(screen, anna)
  for (const [index, { name, settings }] of played.entries()) {
    const menu = await openSettings(anna, 'Playlist')
    await menu.getByRole('button', { name: `${name} hinzufügen` }).click()
    await expect(menu.getByRole('listitem')).toHaveCount(index + 1)
    const round = await entrySettingsOf(anna, index)
    for (const [label, value] of Object.entries(settings)) {
      await round.getByLabel(label).fill(value)
    }
    await closeSettings(anna)
  }
  await chooseLook(anna, '3D-Show')
  await anna.getByRole('button', { name: 'Abend starten' }).click()

  for (const { name } of played) {
    // While the engine compiles, a page without a graphics card stands still for seconds.
    await anna.getByRole('button', { name: 'Nächste Runde starten' }).click(ENGINE_START)
    for (const page of both) {
      await expect(page.locator("html[data-stage3d-wall='godot']")).toBeVisible(ENGINE_START)
      await expect(wallOf(page).getByText(name, { exact: true })).toHaveCount(1, ENGINE_START)
      await expect(fieldOf(page)).toBeVisible({ timeout: 30_000 })
      await expect(fieldOf(page).getByText(/wird geladen/)).toHaveCount(0)
      // Phaser would draw into a canvas in the field; the one of Godot lies behind the page. The
      // map of this game is a still picture, which stays there unseen.
      if (name !== 'Versteckspiel') {
        await expect(fieldOf(page).locator('canvas')).toHaveCount(0)
      }
    }
    await anna.keyboard.down('ArrowRight')
    for (const moment of SHOTS ? ['1', '2'] : ['1']) {
      await anna.waitForTimeout(4_000)
      await shot(name, moment)
    }
    await anna.keyboard.up('ArrowRight')
    const result = wallOf(screen).getByRole('region', { name: 'Ergebnis' })
    await expect(result).toBeVisible({ timeout: 150_000 })
    await shot(name, 'result')
  }
  expect(errors).toEqual([])
})
