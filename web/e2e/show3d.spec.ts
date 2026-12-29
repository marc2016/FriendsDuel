import { expect, test, type Locator, type Page } from '@playwright/test'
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

// Small for a television, because software graphics pay for every pixel.
const TELEVISION = { viewport: { width: 1024, height: 640 } }
const backdropOf = (page: Page) => page.getByTestId('look-backdrop')

// Software graphics draw slowly, and the engine compiles first.
const ENGINE_START = { timeout: 60_000 }
const DRAWN = { timeout: 30_000 }

/**
 * How much gold is seen in the middle of a place on the board, from 0 to 1. Godot puts the golden
 * number of a covered answer there and moves it to the left once the answer is open.
 */
async function goldInTheMiddleOf(place: Locator) {
  const box = (await place.boundingBox())!
  const side = box.height * 0.6
  const clip = {
    x: box.x + (box.width - side) / 2,
    y: box.y + (box.height - side) / 2,
    width: side,
    height: side,
  }
  const picture = (await place.page().screenshot({ clip })).toString('base64')
  return place.page().evaluate(async (png) => {
    const image = new Image()
    image.src = `data:image/png;base64,${png}`
    await image.decode()
    const canvas = new OffscreenCanvas(image.width, image.height)
    const pen = canvas.getContext('2d')!
    pen.drawImage(image, 0, 0)
    const { data } = pen.getImageData(0, 0, image.width, image.height)
    let gold = 0
    for (let i = 0; i < data.length; i += 4) {
      if (data[i] > 200 && data[i + 1] > 150 && data[i + 2] < 130) gold++
    }
    return gold / (data.length / 4)
  }, picture)
}

test('the survey board is played in the 3D studio on television, while phones show Trickfilm', async ({
  browser,
}) => {
  test.setTimeout(180_000)
  const anna = await phone(browser)
  const ben = await phone(browser)
  // Reduced motion, so that a place opens at once.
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

  // What is seen comes from Godot: an accepted answer opens its place in the picture as well.
  await ben.getByRole('button', { name: 'Buzzer' }).click()
  await ben.getByLabel('Antwort').fill('Quatsch mit Soße')
  await ben.keyboard.press('Enter')
  await expect(screen.getByRole('status').first()).toContainText('nicht auf dem Brett')
  const place = board.getByRole('listitem').first()
  await expect(async () => {
    expect(await goldInTheMiddleOf(place)).toBeGreaterThan(0.2)
  }).toPass(DRAWN)
  await anna.getByRole('button', { name: 'Doch richtig' }).click()
  await anna.getByRole('button', { name: 'Platz 1' }).click()
  await expect(place).toContainText(/\d+$/)
  await expect(async () => {
    expect(await goldInTheMiddleOf(place)).toBeLessThan(0.02)
  }).toPass(DRAWN)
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
