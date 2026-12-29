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

test('a phone steers with the stick and a computer with the keys through the arena, and there are points', async ({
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
  await expect(anna.getByRole('img', { name: 'Die Arena um deine Schlange' })).toBeVisible()
  await expect(anna.locator('[data-testid="snake-arena"] canvas')).toBeVisible()
  await expect(ben.getByRole('img', { name: 'Die Arena um deine Schlange' })).toBeVisible()
  await expect(ben.getByText('Pfeiltasten oder W, A, S, D: lenken')).toBeVisible()
  await expect(screen.getByRole('img', { name: 'Die ganze Arena' })).toBeVisible()
  const rows = screen.getByRole('list', { name: 'Schlangen nach Länge' }).getByRole('listitem')
  await expect(rows).toHaveCount(4)
  await shot(anna, 'phone-pixel-snakes-start')
  await expect(screen.getByText("Gleich geht's los")).toBeHidden({ timeout: 10_000 })
  // A canvas that stays empty is a tiny picture.
  const picture = await anna.locator('[data-testid="snake-arena"] canvas').screenshot()
  expect(picture.length).toBeGreaterThan(3_000)

  // Going straight on, Ben's snake reaches the wall, waits and comes back. Anna goes in circles
  // with the stick meanwhile, so she never comes near a wall.
  const { x, y, width } = (await stick.boundingBox())!
  const middle = { x: x + width / 2, y: y + width / 2 }
  await anna.mouse.move(middle.x, middle.y)
  await anna.mouse.down()
  const restart = ben.getByText(/^Neustart in \d Sekunden?$/)
  let turn = 0
  await expect(async () => {
    turn += 0.7
    await anna.mouse.move(middle.x + Math.cos(turn) * 40, middle.y + Math.sin(turn) * 40)
    if (Math.round(turn * 10) === 35) {
      await shot(anna, 'phone-pixel-snakes')
      await shot(ben, 'desktop-pixel-snakes')
      await shot(screen, 'tv-pixel-snakes')
    }
    await expect(restart).toBeVisible({ timeout: 100 })
  }).toPass({ timeout: 30_000, intervals: [100] })
  await expect(rows.filter({ hasText: 'Ben' })).toContainText('Neustart')
  await expect(restart).toBeHidden({ timeout: 5_000 })
  await anna.mouse.up()

  // With the keys Ben can go in circles as well.
  await expect(async () => {
    for (const key of ['w', 'a', 's', 'd']) {
      await ben.keyboard.down(key)
      await ben.waitForTimeout(350)
      await ben.keyboard.up(key)
    }
    await expect(restart).toBeHidden({ timeout: 100 })
  }).toPass({ timeout: 10_000 })
  await shot(anna, 'phone-pixel-snakes-later')
  await shot(screen, 'tv-pixel-snakes-later')

  await expect(anna.getByRole('region', { name: 'Ergebnis' })).toBeVisible({ timeout: 90_000 })
  await expect(screen.getByRole('region', { name: 'Ergebnis' })).toContainText(
    /gewinnt|Unentschieden/,
  )
  await shot(screen, 'tv-pixel-snakes-result')
  await expect(scoreboardOf(anna)).toContainText(/\d/, { timeout: 30_000 })
})

test('a phone that was locked when the round began gets its snake and the stick once it is back', async ({
  browser,
}) => {
  test.setTimeout(90_000)
  const anna = await (await device(browser)).newPage()
  const ben = await (await device(browser)).newPage()
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  // Without anyone in a team the evening would pause.
  const carla = await (await device(browser)).newPage()
  await followInvitation(carla, anna)
  await joinRoom(carla, 'Carla', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben', 'Carla'])
  await watchOn(screen, anna)
  await addPixelSnakes(anna, 60)
  const room = ben.url()
  await anna.getByRole('button', { name: 'Abend starten' }).click()
  const next = anna.getByRole('button', { name: 'Nächste Runde starten' })
  await expect(next).toBeVisible()
  // A page that is gone is like a locked phone: its connection is closed.
  await ben.goto('about:blank')
  await next.click()
  const rows = screen.getByRole('list', { name: 'Schlangen nach Länge' }).getByRole('listitem')
  await expect(rows).toHaveCount(2)
  await expect(screen.getByText("Gleich geht's los")).toBeHidden({ timeout: 10_000 })

  await ben.goto(room)

  const stick = ben.getByTestId('stick')
  await expect(stick).toBeInViewport({ ratio: 1 })
  await expect(ben.getByRole('img', { name: 'Die Arena um deine Schlange' })).toBeVisible()
  await expect(rows.filter({ hasText: 'Ben' })).toBeVisible()
  // Only a snake that is steered stays in the arena: it reaches the wall within nine seconds.
  const { x, y, width } = (await stick.boundingBox())!
  const middle = { x: x + width / 2, y: y + width / 2 }
  await ben.mouse.move(middle.x, middle.y)
  await ben.mouse.down()
  const steeredUntil = Date.now() + 11_000
  for (let turn = 0; Date.now() < steeredUntil; turn += 0.7) {
    await ben.mouse.move(middle.x + Math.cos(turn) * 40, middle.y + Math.sin(turn) * 40)
    await expect(ben.getByText(/^Neustart in/)).toBeHidden({ timeout: 100 })
    await ben.waitForTimeout(100)
  }
  await shot(ben, 'phone-back-in-the-round')
  await shot(screen, 'tv-back-in-the-round')
  await ben.mouse.up()
})
