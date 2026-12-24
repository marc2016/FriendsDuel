import { expect, test, type Page } from '@playwright/test'
import {
  closeOpenDevices,
  closeSettings,
  device,
  followInvitation,
  joinRoom,
  openRoom,
  openSettings,
  phone,
  playersIn,
  startEvening,
  watchOn,
} from './lobby'

test.afterEach(closeOpenDevices)

const TELEVISION = { viewport: { width: 1920, height: 1080 } }
const DESKTOP = { viewport: { width: 1440, height: 900 } }
/** What an iPhone leaves of its screen for a page in Safari. */
const VISIBLE_ON_A_PHONE = { width: 390, height: 664 }

// Set to a folder to keep pictures of the round there, for the pull request and the README.
async function shoot(page: Page, name: string) {
  const folder = process.env.MAP_PIN_SHOTS
  if (folder) {
    await page.screenshot({ path: `${folder}/${name}.png`, scale: 'device' })
  }
}

/** The latitudes a device is sent over its socket, whatever the screen shows of them. */
function latitudesSentTo(page: Page) {
  const latitudes: number[] = []
  const collect = (value: unknown) => {
    if (value === null || typeof value !== 'object') return
    for (const [key, inner] of Object.entries(value)) {
      if (key === 'latitude' && typeof inner === 'number') latitudes.push(inner)
      collect(inner)
    }
  }
  page.on('websocket', (socket) =>
    socket.on('framereceived', ({ payload }) => collect(JSON.parse(String(payload)))),
  )
  return latitudes
}

/** Taps the map at these shares of its width and height. */
async function pinAt(page: Page, x: number, y: number) {
  const box = (await page.getByTestId('pin-board').boundingBox())!
  await page.mouse.click(box.x + box.width * x, box.y + box.height * y)
}

const overflowOf = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight)

test('four players pin a place, nobody is sent the place or the pin of another before the reveal, and a phone never scrolls', async ({
  browser,
}) => {
  test.setTimeout(120_000)
  const players: Record<string, Page> = {
    Anna: await phone(browser),
    Ben: await (await device(browser, DESKTOP)).newPage(),
    Carla: await phone(browser, { viewport: VISIBLE_ON_A_PHONE, deviceScaleFactor: 2 }),
    Dirk: await phone(browser),
  }
  const screen = await (await device(browser, TELEVISION)).newPage()
  const sent = Object.fromEntries(
    Object.entries({ ...players, screen }).map(([name, page]) => [name, latitudesSentTo(page)]),
  )
  await openRoom(players.Anna, 'Anna', 'Rot')
  for (const [name, team] of [
    ['Ben', 'Rot'],
    ['Carla', 'Blau'],
    ['Dirk', 'Blau'],
  ] as const) {
    await followInvitation(players[name], players.Anna)
    await joinRoom(players[name], name, team)
  }
  await expect(playersIn(players.Anna, 'Blau')).toHaveText(['Carla', 'Dirk'])
  await watchOn(screen, players.Anna)
  const menu = await openSettings(players.Anna, 'Playlist')
  await menu.getByRole('button', { name: 'Wo liegt das? hinzufügen' }).click()
  await expect(menu.getByRole('listitem')).toHaveCount(1)
  await closeSettings(players.Anna)
  await startEvening(players.Anna)

  const stage = screen.getByTestId('round-view')
  await expect(stage.getByText('Ort 1 von 5')).toBeVisible()
  await expect(players.Carla.getByTestId('pin-board')).toBeVisible()
  await pinAt(players.Carla, 0.4, 0.45)
  await shoot(players.Carla, 'phone-pinning')
  expect(await overflowOf(players.Carla)).toBeLessThanOrEqual(0)

  await pinAt(players.Ben, 0.6, 0.3)
  await shoot(players.Ben, 'pc-pinning')
  await players.Ben.getByRole('button', { name: 'Hier liegt’s!' }).click()
  await expect(players.Ben.getByText('Deine Nadel steckt. 1 von 4', { exact: false })).toBeVisible()
  await players.Carla.getByRole('button', { name: 'Hier liegt’s!' }).click()
  await expect(stage.getByText('Carla ✓')).toBeVisible()
  await shoot(screen, 'tv-pinning')

  expect(sent.Anna, 'sent to Anna before the reveal').toEqual([])
  expect(sent.Dirk, 'sent to Dirk before the reveal').toEqual([])
  expect(sent.screen, 'sent to the television before the reveal').toEqual([])
  expect(new Set(sent.Carla).size, 'Carla knows only the own pin').toBe(1)

  await pinAt(players.Dirk, 0.5, 0.8)
  await players.Dirk.getByRole('button', { name: 'Hier liegt’s!' }).click()
  await pinAt(players.Anna, 0.3, 0.6)
  await players.Anna.getByRole('button', { name: 'Hier liegt’s!' }).click()

  await expect(stage.getByRole('list', { name: 'Entfernungen' }).getByRole('listitem')).toHaveCount(
    4,
  )
  await expect(stage.getByText(/am nächsten dran: \d+ Punkte für (Rot|Blau)/)).toBeVisible()
  await screen.waitForTimeout(2000)
  await shoot(screen, 'tv-reveal')
  await shoot(players.Carla, 'phone-reveal')
  await shoot(players.Ben, 'pc-reveal')
  expect(await overflowOf(players.Carla)).toBeLessThanOrEqual(0)
})

test('one player alone plays against bots, which pin on their own', async ({ browser }) => {
  test.setTimeout(90_000)
  const anna = await (await device(browser, DESKTOP)).newPage()
  await anna.goto('/spiele/mapPin')
  const start = anna.getByRole('button', { name: 'Mit Bots starten' })
  await expect(start).toBeVisible()
  await shoot(anna, 'details')
  await start.click()

  await expect(anna.getByTestId('pin-board')).toBeVisible({ timeout: 20_000 })
  await pinAt(anna, 0.5, 0.5)
  await anna.getByRole('button', { name: 'Hier liegt’s!' }).click()

  const distances = anna.getByRole('list', { name: 'Entfernungen' }).getByRole('listitem')
  await expect(distances.first()).toBeVisible({ timeout: 40_000 })
  expect(await distances.count()).toBeGreaterThan(1)
})
