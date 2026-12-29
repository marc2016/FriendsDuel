import { createHash } from 'node:crypto'
import { expect, test, type Browser, type Page } from '@playwright/test'
import {
  chooseLook,
  closeOpenDevices,
  closeSettings,
  device,
  entrySettingsOf,
  followInvitation,
  joinRoom,
  openRoom,
  openSettings,
  phone,
  startEvening,
} from './lobby'

// The export of stage3d/ has to be there: npm run stage3d.
test.afterEach(closeOpenDevices)

// Reduced motion, so that a picture changes only with the game.
const COMPUTER = { viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' } as const

// Set to a folder to keep pictures of the games there, for the pull request.
async function shoot(page: Page, name: string) {
  const folder = process.env.SHOW3D_SHOTS
  if (folder) await page.screenshot({ path: `${folder}/${name}.png` })
}

/** Anna at a computer and Ben on a phone play this game in the 3D show. */
async function play(browser: Browser, game: string, seconds?: { label: string; most: number }) {
  const anna = await (await device(browser, COMPUTER)).newPage()
  const ben = await phone(browser)
  const errors: string[] = []
  anna.on('pageerror', (error) => errors.push(String(error)))
  anna.on('console', (message) => {
    if (/SCRIPT ERROR|USER ERROR/.test(message.text())) errors.push(message.text())
  })
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  const menu = await openSettings(anna, 'Playlist')
  await menu.getByRole('button', { name: `${game} hinzufügen` }).click()
  if (seconds) {
    // Slow graphics must not use up the time for the choice.
    const settings = await entrySettingsOf(anna, 0)
    await settings.getByLabel(seconds.label).fill(String(seconds.most))
  }
  await closeSettings(anna)
  await chooseLook(anna, '3D-Show')
  await startEvening(anna)
  // Software graphics draw slowly, and the engine compiles first.
  await expect(anna.locator('html')).toHaveAttribute('data-stage3d-wall', 'godot', {
    timeout: 60_000,
  })
  return { anna, ben, errors }
}

/** The pixels around a point of the page, short enough for a readable failure. */
async function pictureAt(page: Page, { x, y }: { x: number; y: number }) {
  const clip = { x: x - 12, y: y - 40, width: 24, height: 48 }
  return createHash('sha256')
    .update(await page.screenshot({ clip }))
    .digest('hex')
}

async function stillPictureAt(page: Page, point: { x: number; y: number }) {
  let picture = ''
  await expect(async () => {
    picture = await pictureAt(page, point)
    await page.waitForTimeout(700)
    expect(await pictureAt(page, point)).toBe(picture)
  }).toPass({ timeout: 40_000 })
  return picture
}

test('on a computer the needle sticks in the 3D map where the player clicks', async ({
  browser,
}) => {
  test.setTimeout(200_000)
  const { anna, ben, errors } = await play(browser, 'Wo liegt das?', {
    label: 'Sekunden je Ort',
    most: 120,
  })
  const map = (await anna.getByTestId('pin-board').boundingBox())!
  const point = { x: map.x + map.width * 0.4, y: map.y + map.height * 0.6 }
  const before = await stillPictureAt(anna, point)
  await shoot(anna, 'pc-map-question')
  await anna.mouse.click(point.x, point.y)
  await expect.poll(() => pictureAt(anna, point)).not.toBe(before)
  await shoot(anna, 'pc-map-needle')
  // By keyboard: a click waits for the button to stand still, which takes many slow frames.
  await anna.getByRole('button', { name: 'Hier liegt’s!' }).press('Enter')
  await ben.getByTestId('pin-board').click()
  await ben.getByRole('button', { name: 'Hier liegt’s!' }).click()
  await expect(anna.getByRole('list', { name: 'Entfernungen' })).toBeAttached()
  await anna.waitForTimeout(1500)
  await shoot(anna, 'pc-map-result')
  expect(errors).toEqual([])
})

test('on a computer a click between two cards of the 3D timeline chooses the gap', async ({
  browser,
}) => {
  test.setTimeout(200_000)
  const { anna, ben, errors } = await play(browser, 'Zeitstrahl', {
    label: 'Sekunden zum Einordnen',
    most: 120,
  })
  const lockIn = anna.getByRole('button', { name: 'Einloggen' })
  const lockInOfBen = ben.getByRole('button', { name: 'Einloggen' })
  // Whoever is not at turn may place the next card.
  await expect(lockIn.or(anna.getByText('Blau ist dran', { exact: false })).first()).toBeAttached()
  if (!(await lockIn.isVisible())) {
    await ben.getByRole('button', { name: /^vor .* einordnen$/ }).click()
    await lockInOfBen.click()
    await expect(lockIn).toBeVisible({ timeout: 30_000 })
  }
  const gap = (await anna.getByTestId('gap-0').boundingBox())!
  const point = { x: gap.x + gap.width / 2, y: gap.y + gap.height / 2 }
  const before = await stillPictureAt(anna, point)
  await anna.mouse.click(point.x, point.y)
  await expect(anna.getByText(/^Dein Tipp: vor /)).toBeVisible()
  await expect.poll(() => pictureAt(anna, point)).not.toBe(before)
  await shoot(anna, 'pc-timeline-tip')
  await lockIn.press('Enter')
  await anna.waitForTimeout(1500)
  await shoot(anna, 'pc-timeline-after')
  expect(errors).toEqual([])
})

test('the 3D show draws the other picture games', async ({ browser }) => {
  test.setTimeout(240_000)
  for (const [game, name] of [
    ['Filmplakate', 'posters'],
    ['Bildzoom', 'zoom'],
    ['Ländersache', 'countries'],
  ]) {
    const { anna, errors } = await play(browser, game)
    await anna.waitForTimeout(4000)
    await shoot(anna, `pc-${name}`)
    expect(errors, game).toEqual([])
    await closeOpenDevices()
  }
})
