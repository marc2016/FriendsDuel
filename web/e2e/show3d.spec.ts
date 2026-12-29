import { createHash } from 'node:crypto'
import { expect, test, type Page } from '@playwright/test'
import {
  addSurveyBoard,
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
  const screen = await (await device(browser, { ...TELEVISION, reducedMotion: 'reduce' })).newPage()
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

test('a pause leads the 3D show to the sofas and back to the studio', async ({ browser }) => {
  test.setTimeout(120_000)
  const anna = await phone(browser)
  const ben = await phone(browser)
  const screen = await (await device(browser, { ...TELEVISION, reducedMotion: 'reduce' })).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await watchOn(screen, anna)
  await addSurveyBoard(anna, { questions: 1, boardSize: 3, stealEnabled: false })
  await chooseLook(anna, '3D-Show')
  await startEvening(anna)
  await expect(backdropOf(screen)).toHaveAttribute('data-scene', 'studio', ENGINE_START)

  await pressInMenu(anna, 'Anhalten')

  await expect(backdropOf(screen)).toHaveAttribute('data-scene', 'sofas')
  const names = screen.getByRole('list', { name: 'Auf den Sofas' }).getByRole('listitem')
  await expect(names).toHaveText(['Anna', 'Ben'], ENGINE_START)
  // Godot has told where they sit: Anna on the red sofa at the left, Ben on the blue one.
  const [red, blue] = await names.evaluateAll((all) =>
    all.map((name) => name.getBoundingClientRect().x / window.innerWidth),
  )
  expect(red).toBeGreaterThan(0)
  expect(red).toBeLessThan(0.5)
  expect(blue).toBeGreaterThan(0.5)
  expect(blue).toBeLessThan(1)

  await anna.getByRole('button', { name: 'Fortsetzen' }).click()
  await expect(backdropOf(screen)).toHaveAttribute('data-scene', 'studio', ENGINE_START)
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
