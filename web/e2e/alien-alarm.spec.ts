import { expect, test, type Locator, type Page } from '@playwright/test'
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
const SHOTS = process.env.ALIEN_ALARM_SHOTS

async function shot(page: Page, name: string) {
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` })
}

function fieldOf(page: Page) {
  return page.getByRole('img', { name: 'Die Raumstation auf dem Mond' })
}

async function placeOn(field: Locator, x: number, y: number) {
  const box = (await field.boundingBox())!
  return { x: box.x + box.width * x, y: box.y + box.height * y }
}

test('both defend the station once, one with the mouse and one on the phone', async ({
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
  const menu = await openSettings(anna, 'Playlist')
  await menu.getByRole('button', { name: 'Alien-Alarm hinzufügen' }).click()
  await expect(menu.getByRole('listitem')).toHaveCount(1)
  const round = await entrySettingsOf(anna, 0)
  await round.getByLabel('Zeit je Hälfte (Sekunden)').fill('30')
  await closeSettings(anna)
  await startEvening(anna)

  // Chance decides who defends first.
  const defends = 'Ihr verteidigt die Station!'
  const attacks = 'Tippe auf deinen Rand'
  await expect(anna.getByText(defends).or(anna.getByText(attacks))).toBeVisible({ timeout: 20_000 })
  const annaDefends = await anna.getByText(defends).isVisible()

  for (const half of [1, 2]) {
    const [defender, attacker] = annaDefends === (half === 1) ? [anna, ben] : [ben, anna]
    await expect(defender.getByText(defends)).toBeVisible({ timeout: 25_000 })
    await expect(attacker.getByText(attacks)).toBeVisible()
    await expect(screen.getByText(/verteidigt · (Rot|Blau) schickt Aliens$/)).toBeVisible()
    await expect(screen.locator('canvas').first()).toBeVisible()
    await shot(screen, `tv-ready-${half}`)
    await expect(defender.getByText(/^Noch 100 % Energie$/)).toBeVisible({ timeout: 10_000 })

    // Nobody shoots at the first aliens, so they reach the station.
    const crystals = attacker.getByRole('meter', { name: 'Kristalle' })
    await attacker.getByRole('button', { name: /^Krabbler/ }).click()
    const top = await placeOn(fieldOf(attacker), 0.5, 0.03)
    await attacker.mouse.click(top.x, top.y)
    await attacker.mouse.click(top.x + 40, top.y)
    await expect(defender.getByText(/^Noch 9\d % Energie$/)).toBeVisible({ timeout: 15_000 })
    await attacker.getByRole('button', { name: /^Glibber/ }).click()
    const left = await placeOn(fieldOf(attacker), 0.02, 0.5)
    await attacker.mouse.click(left.x, left.y)
    await attacker.getByRole('button', { name: /^Flitzer/ }).click()
    const right = await placeOn(fieldOf(attacker), 0.98, 0.5)
    // Two of them, so that the crystals are far from enough for a queen, however slow this runs.
    await attacker.mouse.click(right.x, right.y)
    await attacker.mouse.click(right.x, right.y - 20)
    await attacker.getByRole('button', { name: /^Königin/ }).click()
    await attacker.mouse.click(right.x, right.y)
    await expect(attacker.getByText(/^Es fehlen \d+ Kristalle\.$/)).toBeVisible()
    // Only for the pictures: until then the aliens are well on their way.
    if (SHOTS) await attacker.waitForTimeout(3_000)

    const heat = defender.getByRole('meter', { name: 'Hitze des Lasers' })
    const target = await placeOn(fieldOf(defender), 0.95, 0.5)
    await defender.mouse.move(target.x, target.y)
    await defender.mouse.down()
    await expect(heat).not.toHaveAttribute('aria-valuenow', '0')
    const name = (page: Page) => (page === anna ? 'desktop' : 'phone')
    await Promise.all([
      shot(defender, `${name(defender)}-defends`),
      shot(attacker, `${name(attacker)}-attacks`),
      shot(screen, `tv-playing-${half}`),
    ])
    // Held for long, the laser overheats.
    await expect(defender.getByText(/^Zu heiß!/).filter({ visible: true })).toBeVisible({
      timeout: 10_000,
    })
    await defender.mouse.up()
    await expect(crystals).toHaveText(/^(1[89]|[2-4]\d)$/, { timeout: 15_000 })
    await attacker.getByRole('button', { name: /^Störung/ }).click()
    await expect(
      defender.getByText(/^(Gestört!|Dein Laser ist gestört!)$/).filter({ visible: true }),
    ).toBeVisible()

    await expect(screen.getByRole('region', { name: 'Ergebnis' })).toContainText(
      `${half}. Hälfte: ${defender === anna ? 'Rot' : 'Blau'} rettet`,
      { timeout: 40_000 },
    )
    await shot(screen, `tv-result-${half}`)
    await shot(anna, `desktop-result-${half}`)
  }
  await expect(scoreboardOf(anna)).toContainText(/[1-9]/, { timeout: 30_000 })
})
