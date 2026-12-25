import { expect, test, type Locator, type Page } from '@playwright/test'
import {
  addSurveyBoard,
  addTestRound,
  chooseLook,
  closeOpenDevices,
  closeSettings,
  device,
  followInvitation,
  joinRoom,
  openRoom,
  openSettings,
  phone,
  pressInMenu,
  startEvening,
  watchOn,
} from './lobby'
import { overlap } from './helpers'

test.afterEach(closeOpenDevices)

const TELEVISION = { viewport: { width: 1600, height: 900 } }
const PHONE = { viewport: { width: 390, height: 844 } }

function linesOf(text: Locator) {
  return text.evaluate((element) => {
    const range = document.createRange()
    range.selectNodeContents(element)
    return new Set([...range.getClientRects()].map(({ top }) => Math.round(top))).size
  })
}

async function boxOf(locator: Locator) {
  return (await locator.boundingBox())!
}

function roundnessOf(locator: Locator) {
  return locator.evaluate((element) => parseFloat(getComputedStyle(element).borderTopLeftRadius))
}

test('in Trickfilm the wall, the desks and the signs of the studio are round', async ({
  browser,
}) => {
  test.slow()
  const anna = await phone(browser, PHONE)
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  const ben = await phone(browser, PHONE)
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await watchOn(screen, anna)
  await addSurveyBoard(anna, { questions: 1, boardSize: 3, stealEnabled: false })
  await chooseLook(anna, 'Trickfilm')

  const wall = (page: Page) => page.getByTestId('studio-wall')
  for (const part of [
    screen.getByRole('region', { name: 'Einladung' }),
    screen.locator('.speaking-host-bubble'),
    screen.locator('.podium-seat-front').first(),
  ]) {
    expect(await roundnessOf(part)).toBeGreaterThanOrEqual(12)
  }

  await startEvening(anna)
  await expect(anna.getByTestId('score-sign').first()).toBeVisible()
  expect(await roundnessOf(wall(screen))).toBeGreaterThanOrEqual(12)
  expect(await roundnessOf(wall(anna))).toBeGreaterThanOrEqual(12)
  expect(await roundnessOf(anna.getByTestId('score-sign').first())).toBeGreaterThanOrEqual(12)
})

test('in Trickfilm a draw keeps the word „Unentschieden“ in one line on the wall of the television', async ({
  browser,
}) => {
  const anna = await phone(browser, PHONE)
  const ben = await phone(browser, PHONE)
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await watchOn(screen, anna)
  await addTestRound(anna, 10)
  await chooseLook(anna, 'Trickfilm')
  await startEvening(anna)
  await pressInMenu(anna, 'Runde überspringen')

  const heading = screen.getByRole('heading', { name: 'Unentschieden' })
  await expect(heading).toBeVisible()
  expect(await linesOf(heading)).toBe(1)
  const wall = await boxOf(screen.getByRole('region', { name: 'Ergebnis' }))
  for (const text of [screen.getByText('Das Ende des Abends'), screen.getByText(/^Endstand/)]) {
    const { y, height } = await boxOf(text)
    expect(y).toBeGreaterThan(wall.y)
    expect(y + height).toBeLessThan(wall.y + wall.height)
  }
})

test('in Trickfilm the longest name of a game stays in one line at the standings', async ({
  browser,
}) => {
  const anna = await phone(browser, PHONE)
  const ben = await phone(browser, PHONE)
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await watchOn(screen, anna)
  await addTestRound(anna, 10)
  const menu = await openSettings(anna, 'Playlist')
  await menu.getByRole('button', { name: 'Turmverteidigung hinzufügen' }).click()
  await closeSettings(anna)
  await chooseLook(anna, 'Trickfilm')
  await startEvening(anna)
  await pressInMenu(anna, 'Runde überspringen')

  const heading = screen.locator('.standings').getByRole('heading', { name: 'Turmverteidigung' })
  await expect(heading).toBeVisible()
  expect(await linesOf(heading)).toBe(1)
})

for (const [game, id] of [
  ['Umfragebrett', 'surveyBoard'],
  ['Turmverteidigung', 'towerDefense'],
]) {
  test(`in Trickfilm the name ${game} keeps clear of the round on a phone, and the buzzer of the desks`, async ({
    browser,
  }) => {
    const anna = await phone(browser, { viewport: { width: 360, height: 640 } })
    await anna.goto(`/spiele/${id}`)
    await anna.getByRole('button', { name: /Mit Bots starten|Allein ausprobieren/ }).click()
    await expect(anna.getByRole('button', { name: 'Admin-Menü' })).toBeVisible()
    await chooseLook(anna, 'Trickfilm')

    const name = anna.locator('.studio-wall-title')
    await expect(name).toHaveText(game)
    const textOf = (locator: Locator) =>
      locator.evaluate((element) => {
        const range = document.createRange()
        range.selectNodeContents(element)
        const { x, y, width, height } = range.getBoundingClientRect()
        return { x, y, width, height }
      })
    const round = anna.locator('.studio-wall-round > :last-child')
    expect(overlap(await textOf(name), await textOf(round))).toBe(false)

    const buzzer = anna.locator('.studio-buzzer .buzzer')
    if ((await buzzer.count()) > 0) {
      const desk = anna.getByTestId('podium-desk').first()
      expect((await boxOf(buzzer)).height).toBeLessThanOrEqual(96)
      // Where the page would be too long for the phone, the desk steps aside.
      if (await desk.isVisible()) {
        expect(overlap(await boxOf(buzzer), await boxOf(desk))).toBe(false)
      }
    }
  })
}

test('in Trickfilm everyone spends a break on the sofas of its own studio, with no face behind a sign', async ({
  browser,
}) => {
  const anna = await phone(browser, PHONE)
  const ben = await phone(browser, PHONE)
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await watchOn(screen, anna)
  await addSurveyBoard(anna, { questions: 1, boardSize: 3, stealEnabled: false })
  await chooseLook(anna, 'Trickfilm')
  await startEvening(anna)
  await expect(screen.getByTestId('look-backdrop')).toHaveAttribute('data-scene', 'studio')

  await pressInMenu(anna, 'Anhalten')
  for (const [page, guests] of [
    [screen, 2],
    [anna, 1],
  ] as const) {
    const scene = page.getByTestId('break-scene')
    await expect(scene.getByRole('list', { name: 'Auf den Sofas' })).toBeVisible()
    await expect(page.getByTestId('break-canvas')).toHaveCount(0)
    const seated = scene.locator('.soft-studio-figure:not([data-on-foot])')
    await expect(seated).toHaveCount(2)
    const signs = await Promise.all(
      (await scene.getByTestId('score-sign').all()).map((sign) => boxOf(sign)),
    )
    const inPicture = (
      await Promise.all((await seated.all()).map((figure) => boxOf(figure)))
    ).filter(({ x, width }) => x + width > 0 && x < page.viewportSize()!.width)
    expect(inPicture).toHaveLength(guests)
    for (const figure of inPicture) {
      for (const sign of signs) expect(overlap(figure, sign)).toBe(false)
    }
  }
})
