import { expect, test, type Page } from '@playwright/test'
import {
  closeOpenDevices,
  closeSettings,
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

const enter = (page: Page) => page.getByRole('button', { name: 'Vollbild', exact: true }).click()
const leave = (page: Page) => page.getByRole('button', { name: 'Vollbild beenden' }).click()
const wallOf = (page: Page) => page.getByTestId('studio-wall')
const browserIsFull = (page: Page) => page.evaluate(() => document.fullscreenElement !== null)
const widthTaken = (page: Page) =>
  wallOf(page).evaluate((wall) => wall.getBoundingClientRect().width / window.innerWidth)
const tooLong = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight)

async function evening(admin: Page, ben: Page, games: string[], television?: Page) {
  await openRoom(admin, 'Anna', 'Rot')
  await followInvitation(ben, admin)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(admin, 'Blau')).toHaveCount(1)
  if (television) await watchOn(television, admin)
  const settings = await openSettings(admin, 'Playlist')
  for (const [index, game] of games.entries()) {
    await settings.getByRole('button', { name: `${game} hinzufügen`, exact: true }).click()
    await expect(settings.getByRole('listitem')).toHaveCount(index + 1)
  }
  await closeSettings(admin)
  await startEvening(admin)
}

test('the game area fills every screen on its own, and only there', async ({ browser }) => {
  // Three screens and a whole question take most of the usual 30 seconds even on a quiet runner.
  test.slow()
  const pc = await phone(browser, { viewport: { width: 1440, height: 900 } })
  const ben = await phone(browser)
  const television = await phone(browser, { viewport: { width: 1920, height: 1080 } })
  await evening(pc, ben, ['Schätzduell'], television)
  await expect(wallOf(pc)).toBeVisible()

  await enter(pc)
  await expect.poll(() => browserIsFull(pc)).toBe(true)
  await expect(wallOf(ben)).toBeVisible()
  await expect.poll(() => browserIsFull(ben)).toBe(false)
  await enter(ben)
  await enter(television)

  for (const page of [pc, ben, television]) {
    await expect.poll(() => widthTaken(page)).toBe(1)
    await expect.poll(() => tooLong(page)).toBeLessThanOrEqual(0)
    await expect(page.getByRole('region', { name: 'Punktestand' })).toHaveCount(0)
  }

  // What the game needs is still there.
  await expect(pc.getByRole('button', { name: 'Admin-Menü' })).toBeVisible()
  await expect(television.getByRole('button', { name: /^Ton / })).toBeVisible()
  for (const page of [pc, ben]) {
    await page.getByRole('textbox').fill('1800')
    await page.getByRole('button', { name: 'Abschicken' }).click()
  }
  await expect(television.getByText('Frage 2 von 5')).toBeVisible({ timeout: 20_000 })

  await leave(pc)
  await expect.poll(() => browserIsFull(pc)).toBe(false)
  await expect.poll(() => widthTaken(pc)).toBeLessThan(1)
  await expect(pc.getByRole('region', { name: 'Punktestand' })).toBeVisible()
  await expect.poll(() => widthTaken(television)).toBe(1)
})

test('the full screen stays for the next game and ends with the evening', async ({ browser }) => {
  test.slow()
  const pc = await phone(browser, { viewport: { width: 1440, height: 900 } })
  const ben = await phone(browser)
  await evening(pc, ben, ['Bildzoom', 'Farbfolge'])
  await enter(pc)

  await skipRound(pc)
  await pc.getByRole('button', { name: 'Nächste Runde starten' }).click({ timeout: 30_000 })
  await expect(pc.getByRole('button', { name: 'Vollbild beenden' })).toBeVisible()
  await expect.poll(() => browserIsFull(pc)).toBe(true)
  await expect.poll(() => widthTaken(pc)).toBe(1)

  await skipRound(pc)
  await expect.poll(() => browserIsFull(pc), { timeout: 30_000 }).toBe(false)
})

// The box of a field of play and how much of the wall it takes from side to side (issue 344).
const fieldTaken = (page: Page, field: string) =>
  page
    .locator(field)
    .first()
    .evaluate((element) => {
      const { width, height } = element.getBoundingClientRect()
      return { ratio: width / height, part: width / window.innerWidth }
    })

for (const { game, field } of [
  { game: 'Versteckspiel', field: '.field-wide' },
  { game: 'Nacht im Museum', field: '.field-wide' },
  { game: 'Turmverteidigung', field: '.studio-field' },
  { game: 'Alien-Alarm', field: '.field-spread' },
  { game: 'Sockenjagd', field: '.field-spread' },
  { game: 'Pixel-Schlangen', field: '.snake-arena' },
]) {
  test(`${game} goes over the width of a PC in full screen`, async ({ browser }) => {
    test.slow()
    const screen = { viewport: { width: 1440, height: 810 } }
    const anna = await phone(browser, screen)
    const ben = await phone(browser, screen)
    await evening(anna, ben, [game])
    await expect(wallOf(anna)).toBeVisible()
    await expect(wallOf(ben)).toBeVisible()
    // Who seeks in Versteckspiel sees only a map at first, so the screen with the field counts.
    await expect
      .poll(async () => (await anna.locator(field).count()) + (await ben.locator(field).count()))
      .toBeGreaterThan(0)
    const pc = (await anna.locator(field).count()) > 0 ? anna : ben
    await enter(pc)

    await expect.poll(async () => (await fieldTaken(pc, field)).part).toBeGreaterThan(0.75)
    await expect.poll(async () => (await fieldTaken(pc, field)).ratio).toBeGreaterThan(2)
    await expect.poll(() => tooLong(pc)).toBeLessThanOrEqual(0)
  })
}

async function skipRound(admin: Page) {
  await admin.getByRole('button', { name: 'Admin-Menü' }).click()
  await admin.getByRole('button', { name: 'Runde überspringen' }).click()
}
