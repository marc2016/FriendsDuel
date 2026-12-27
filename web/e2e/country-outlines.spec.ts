import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import {
  closeOpenDevices,
  closeSettings,
  device,
  followInvitation,
  joinRoom,
  openRoom,
  openSettings,
  playersIn,
  startEvening,
  watchOn,
  showOnPhonesToo,
} from './lobby'

test.afterEach(closeOpenDevices)

const TELEVISION = { viewport: { width: 1920, height: 1080 } }
const DESKTOP = { viewport: { width: 1440, height: 900 } }
// What Safari leaves of the screen of an iPhone between its bars.
const PHONE = {
  viewport: { width: 390, height: 664 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
}

const RESOURCES = new URL('../../server/src/main/resources/', import.meta.url)
const MAPS = JSON.parse(readFileSync(new URL('countries/maps.json', RESOURCES), 'utf8')) as Record<
  string,
  { outline: string }
>
const SEED = ['V59__outline_catalog_seed.sql', 'V80__more_outline_content.sql']
  .map((file) => readFileSync(new URL(`db/migration/${file}`, RESOURCES), 'utf8'))
  .join('\n')

/** The name behind an outline, which the server does not send before the reveal. */
function nameOf(outline: string) {
  const id = Object.keys(MAPS).find((each) => MAPS[each].outline === outline)
  return new RegExp(`\\('${id}', .*?"name": "([^"]+)"`).exec(SEED)![1]
}

// Set to a folder to keep pictures of the round there, for the pull request and the README.
async function shoot(page: Page, name: string) {
  const folder = process.env.OUTLINE_SHOTS
  if (folder) {
    await page.screenshot({ path: `${folder}/${name}.png`, scale: 'device' })
  }
}

/** The last outline a device was sent over its socket. */
function outlineSentTo(page: Page) {
  const sent = { outline: '' }
  const collect = (value: unknown) => {
    if (value === null || typeof value !== 'object') return
    for (const [key, inner] of Object.entries(value)) {
      if (key === 'outline' && typeof inner === 'string') sent.outline = inner
      collect(inner)
    }
  }
  page.on('websocket', (socket) =>
    socket.on('framereceived', ({ payload }) => collect(JSON.parse(String(payload)))),
  )
  return sent
}

async function expectNoScrolling(page: Page) {
  const hidden = await page.evaluate(
    () => document.documentElement.scrollHeight - window.innerHeight,
  )
  expect(hidden, 'pixels to scroll').toBeLessThanOrEqual(0)
}

async function guess(page: Page, text: string) {
  await page.getByLabel('Antwort').fill(text)
  await page.getByRole('button', { name: 'Abschicken' }).click()
}

test('three players and a main screen guess an outline: hints one by one, one try for each, the first right answer of each team counts, and no phone scrolls', async ({
  browser,
}) => {
  test.setTimeout(150_000)
  const anna = await (await device(browser, PHONE)).newPage()
  const ben = await (await device(browser, DESKTOP)).newPage()
  const carla = await (await device(browser, PHONE)).newPage()
  const screen = await (await device(browser, TELEVISION)).newPage()
  const sent = outlineSentTo(screen)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Rot')
  await followInvitation(carla, anna)
  await joinRoom(carla, 'Carla', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Carla'])
  await watchOn(screen, anna)
  const menu = await openSettings(anna, 'Playlist')
  await menu.getByRole('button', { name: 'Ländersache hinzufügen' }).click()
  await expect(menu.getByRole('listitem')).toHaveCount(1)
  await closeSettings(anna)
  await startEvening(anna)

  const stage = screen.getByTestId('round-view')
  await expect(stage.getByRole('heading', { name: 'Welches Land ist das?' })).toBeVisible()
  await expect(stage.getByRole('listitem').first()).toHaveAttribute('aria-current', 'step')
  await shoot(screen, 'tv-outline')
  const name = nameOf(sent.outline)

  // The room admin has the most on the phone: the field and the buttons for the evening.
  await expect(anna.getByLabel('Antwort')).toBeVisible()
  await shoot(anna, 'phone-admin')
  await expectNoScrolling(anna)

  await guess(carla, 'Atlantis')
  await expect(carla.getByText(/^„Atlantis“ ist es nicht\./)).toBeVisible()
  await expect(carla.getByLabel('Antwort')).toBeHidden()
  await expectNoScrolling(carla)

  await expect(stage.getByRole('img', { name: /mit Nachbarn und Meer/ })).toBeVisible({
    timeout: 15_000,
  })
  await shoot(screen, 'tv-neighbours')
  await carla.getByLabel('Antwort').fill(name.slice(0, 3))
  await expectNoScrolling(carla)
  await shoot(carla, 'phone-guess')
  // The keyboard takes away the lower part of the screen: map and field stay in sight together.
  await showOnPhonesToo(carla)
  await carla.setViewportSize({ width: 390, height: 370 })
  await carla.getByLabel('Antwort').scrollIntoViewIfNeeded()
  await expect(carla.getByTestId('country-map')).toBeInViewport({ ratio: 0.9 })
  await expect(carla.getByLabel('Antwort')).toBeInViewport({ ratio: 0.9 })
  await shoot(carla, 'phone-keyboard')
  await carla.setViewportSize(PHONE.viewport)
  await shoot(ben, 'computer-guess')

  await guess(ben, name.toLowerCase())
  await expect(stage.getByRole('heading', { name: /^Ben: \+[123] für Rot$/ })).toBeVisible()
  await expect(ben.getByText(name, { exact: true })).toBeVisible()
  await expect(anna.getByRole('heading', { name, exact: true })).toBeVisible()
  await expectNoScrolling(anna)
  await shoot(anna, 'phone-solved')
  await expect(screen.getByText(name, { exact: true })).toBeHidden()
  await expect(carla.getByText(name, { exact: true })).toBeHidden()

  await expect(stage.getByText(/^Beginnt mit /)).toBeVisible({ timeout: 30_000 })
  await shoot(screen, 'tv-letter')
  await guess(carla, name)
  await expect(
    stage.getByRole('heading', { name: /^Ben: \+[123] für Rot · Carla: \+1 für Blau$/ }),
  ).toBeVisible()
  await expect(stage.getByText(name, { exact: true })).toBeVisible()
  await expect(stage.getByText('Auch getippt: Atlantis (Carla)')).toBeVisible()
  await screen.waitForTimeout(700)
  await shoot(screen, 'tv-reveal')
  await shoot(carla, 'phone-reveal')
  await shoot(ben, 'computer-reveal')
  await expectNoScrolling(carla)

  await expect(stage.getByText(/^Land 2 von 8/)).toBeVisible({ timeout: 15_000 })
  await expect(carla.getByLabel('Antwort')).toBeVisible()
})

test('one player alone plays against bots', async ({ browser }) => {
  test.setTimeout(120_000)
  const anna = await (await device(browser, DESKTOP)).newPage()
  await anna.goto('/spiele/countryOutlines')
  await expect(anna.getByRole('button', { name: 'Mit Bots starten' })).toBeVisible({
    timeout: 20_000,
  })
  await shoot(anna, 'details')
  await anna.getByRole('button', { name: 'Mit Bots starten' }).click()

  await expect(anna.getByRole('heading', { name: 'Welches Land ist das?' })).toBeVisible({
    timeout: 20_000,
  })
  await expect(anna.getByText(/^Land 2 von 8/)).toBeVisible({ timeout: 70_000 })
})
