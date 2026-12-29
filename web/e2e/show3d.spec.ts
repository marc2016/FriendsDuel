import { createHash } from 'node:crypto'
import { expect, test, type Browser, type Page } from '@playwright/test'
import {
  addSurveyBoard,
  addTestRound,
  chooseLook,
  closeOpenDevices,
  device,
  followInvitation,
  joinRoom,
  openRoom,
  phone,
  pressInMenu,
  startEvening,
  watchOn,
} from './lobby'

// The export of stage3d/ has to be there: npm run stage3d.
test.afterEach(closeOpenDevices)

const TELEVISION = { viewport: { width: 1600, height: 900 } }
const backdropOf = (page: Page) => page.getByTestId('look-backdrop')

// Software graphics draw slowly, and the engine compiles first.
const ENGINE_START = { timeout: 60_000 }

/** Software graphics are too slow for the show; without this the device would change to Trickfilm. */
async function televisionWithFixedQuality(browser: Browser) {
  const television = await device(browser, { ...TELEVISION, reducedMotion: 'reduce' })
  await television.addInitScript(() =>
    window.localStorage.setItem('friendsduel.stage3d-quality', 'fixed'),
  )
  return television.newPage()
}

type Place = { x: number; y: number; width: number; height: number }

/** The pixels of a part of the screen, short enough for a readable failure. */
async function pictureOf(page: Page, clip: Place) {
  return createHash('sha256')
    .update(await page.screenshot({ clip }))
    .digest('hex')
}

test('the survey board is played in the 3D studio on television, while phones show Trickfilm', async ({
  browser,
}) => {
  test.setTimeout(180_000)
  const anna = await phone(browser)
  const ben = await phone(browser)
  // Reduced motion, so that a picture changes only with the game.
  const screen = await televisionWithFixedQuality(browser)
  const errors: string[] = []
  screen.on('pageerror', (error) => errors.push(String(error)))
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await watchOn(screen, anna)
  await addSurveyBoard(anna, { questions: 1, boardSize: 3, stealEnabled: false })
  await chooseLook(anna, '3D-Show')
  await startEvening(anna)

  await expect(backdropOf(screen)).toHaveAttribute('data-backdrop', 'show3d', ENGINE_START)
  await expect(screen.locator('html')).toHaveAttribute('data-stage3d-wall', 'godot')
  await expect(backdropOf(anna)).toHaveAttribute('data-backdrop', 'animated')
  await expect(anna.locator('#stage3d-canvas')).toHaveCount(0)

  // Unseen, yet there for screen readers.
  const board = screen.getByRole('list', { name: 'Brett' })
  await expect(board.getByRole('listitem')).toHaveCount(3)

  // What is seen comes from Godot: an accepted answer changes its picture of the wall.
  await ben.getByRole('button', { name: 'Buzzer' }).click()
  await ben.getByLabel('Antwort').fill('Quatsch mit Soße')
  await ben.keyboard.press('Enter')
  await expect(screen.getByRole('status').first()).toContainText('nicht auf dem Brett')
  const place = board.getByRole('listitem').first()
  const clip = (await place.boundingBox())!
  let hidden = ''
  await expect(async () => {
    hidden = await pictureOf(screen, clip)
    await screen.waitForTimeout(1_000)
    expect(await pictureOf(screen, clip)).toBe(hidden)
  }).toPass({ timeout: 40_000 })
  await anna.getByRole('button', { name: 'Doch richtig' }).click()
  await anna.getByRole('button', { name: 'Platz 1' }).click()
  await expect(place).toContainText(/\d+$/)
  await expect.poll(() => pictureOf(screen, clip)).not.toBe(hidden)
  expect(errors).toEqual([])
})

test('standings and finale are drawn in 3D, with their texts on the page', async ({ browser }) => {
  test.setTimeout(180_000)
  const anna = await phone(browser)
  const ben = await phone(browser)
  const screen = await televisionWithFixedQuality(browser)
  const errors: string[] = []
  screen.on('pageerror', (error) => errors.push(String(error)))
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await watchOn(screen, anna)
  await addTestRound(anna, 10)
  await addTestRound(anna, 10)
  await chooseLook(anna, '3D-Show')
  await startEvening(anna)
  await expect(backdropOf(screen)).toHaveAttribute('data-scene', 'studio', ENGINE_START)

  await pressInMenu(anna, 'Runde überspringen')
  await expect(backdropOf(screen)).toHaveAttribute('data-scene', 'standings')
  await expect(screen.getByRole('region', { name: 'Als Nächstes' })).toBeVisible()
  await expect(screen.getByTestId('platform').first()).toHaveCSS('opacity', '0')

  await anna.getByRole('button', { name: 'Nächste Runde starten' }).click()
  await expect(backdropOf(screen)).toHaveAttribute('data-scene', 'studio')
  await pressInMenu(anna, 'Runde überspringen')
  await expect(backdropOf(screen)).toHaveAttribute('data-scene', 'finale')
  await expect(screen.getByRole('heading', { name: 'Unentschieden' })).toBeAttached()
  await expect(screen.locator('.ceremony-result')).toHaveCSS('opacity', '0')
  expect(errors).toEqual([])
})

test('a television without WebGL 2 shows the 3D show in Trickfilm', async ({ browser }) => {
  const anna = await phone(browser)
  const television = await device(browser, TELEVISION)
  await television.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      kind: string,
      options?: unknown,
    ) {
      return kind === 'webgl2' ? null : original.call(this, kind, options)
    } as typeof original
  })
  const screen = await television.newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await watchOn(screen, anna)
  await chooseLook(anna, '3D-Show')

  await expect(screen.locator('html')).toHaveAttribute('data-look', 'animated')
  await expect(backdropOf(screen)).toHaveAttribute('data-backdrop', 'animated')
  await expect(screen.locator('#stage3d-canvas')).toHaveCount(0)
})
