import { expect, test, type Browser, type Locator, type Page } from '@playwright/test'
import { renderedFontsOf, settled } from './helpers'
import {
  addSurveyBoard,
  addTestRound,
  chooseLook,
  closeOpenDevices,
  device,
  followInvitation,
  joinRoom,
  openFigureDialog,
  openRoom,
  openSettings,
  phone,
  playersIn,
  roomCode,
  roundStartBandPlayed,
  scoreboardOf,
  watchOn,
} from './lobby'

test.afterEach(closeOpenDevices)

async function openRoomInComicPop(page: Page) {
  await openRoom(page, 'Anna', 'Rot')
  await chooseLook(page, 'Comic-Pop')
}

async function startEveningInComicPop(anna: Page, browser: Browser) {
  await openRoomInComicPop(anna)
  const ben = await phone(browser)
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await addTestRound(anna, 30)
  await anna.getByRole('button', { name: 'Abend starten' }).click()
  return ben
}

test('Comic-Pop draws show numbers in the Lilita One comic typeface and other text in Nunito', async ({
  page,
}) => {
  await openRoomInComicPop(page)

  expect(await renderedFontsOf(roomCode(page))).toEqual([expect.stringMatching(/^Lilita One/)])
  expect(await renderedFontsOf(playersIn(page, 'Rot'))).toEqual([expect.stringMatching(/^Nunito/)])
})

test('Comic-Pop never fakes a bold Lilita One, which comes in a single weight', async ({
  page,
}) => {
  await openRoomInComicPop(page)

  await expect(roomCode(page)).toHaveCSS('font-weight', '800')
  await expect(roomCode(page)).toHaveCSS('font-synthesis-weight', 'none')
})

const INK = 'rgb(17, 17, 17)'
const WHITE = 'rgb(255, 255, 255)'
// Tailwind mixes the veil in oklab; a lightness below 0.2 is close to black.
const DARK_VEIL = /^oklab\(0\.[01]\d* .* \/ 0\.8\)$/
const TEAM_RED_DESK = 'rgb(230, 57, 70)'
const TEAM_BLUE_DESK = 'rgb(58, 134, 255)'

test('Comic-Pop frames panels with a thick black outline and a black shadow set off to the lower right', async ({
  page,
}) => {
  await openRoomInComicPop(page)

  const frame = page.getByTestId('lit-panel')
  await expect(frame.locator(roomCode(page))).toBeVisible()
  await expect(frame).toHaveCSS('border-top-width', '5px')
  await expect(frame).toHaveCSS('border-top-color', INK)
  await expect(frame).toHaveCSS('box-shadow', /rgb\(17, 17, 17\) 8px 8px 0px 0px$/)
})

test('Comic-Pop shows the score as white digits with a black outline on a desk in the full team colour', async ({
  page,
  browser,
}) => {
  await startEveningInComicPop(page, browser)

  for (const [team, colour] of [
    ['Rot', TEAM_RED_DESK],
    ['Blau', TEAM_BLUE_DESK],
  ]) {
    const tile = scoreboardOf(page).getByTestId('team-score').filter({ hasText: team })
    await expect(tile).toHaveCSS('background-color', colour)
    await expect(tile).toHaveCSS('border-left-color', INK)
    const digits = tile.getByText('0')
    await expect(digits).toHaveCSS('color', WHITE)
    await expect(digits).toHaveCSS('-webkit-text-stroke-color', INK)
    await expect(digits).toHaveCSS('paint-order', 'stroke')
  }
})

test('on a 360 × 640 phone in Comic-Pop the score of the winning team shows its trophy, name and digits in full', async ({
  page,
  browser,
}) => {
  const ben = await startEveningInComicPop(page, browser)
  await ben.getByRole('button', { name: 'Buzzer' }).click()
  await expect(page.getByRole('heading', { name: 'Blau gewinnt' })).toBeVisible()

  const tile = scoreboardOf(page).getByTestId('team-score').filter({ hasText: 'Blau' })
  await expect(tile.getByText('30', { exact: true })).toBeVisible()
  await settled(page)
  const inside = await tile.evaluate((element) => {
    const edge = element.getBoundingClientRect()
    const left = edge.left + element.clientLeft
    const right = left + element.clientWidth
    return [...element.querySelectorAll('span, svg')].every((piece) => {
      const box = piece.getBoundingClientRect()
      return box.left >= left && box.right <= right
    })
  })
  expect(inside).toBe(true)
})

test('Comic-Pop outlines the crest, the cross of a strike and the buzzer in black', async ({
  page,
  browser,
}) => {
  await openRoomInComicPop(page)
  const television = await device(browser, { viewport: { width: 1920, height: 1080 } })
  const screen = await television.newPage()
  await watchOn(screen, page)
  await expect(screen.locator('html')).toHaveAttribute('data-look', 'comic-pop')
  const strokeOf = (outline: Locator) => outline.evaluate((shape) => getComputedStyle(shape).stroke)

  const fillOf = (cell: Locator) => cell.evaluate((shape) => getComputedStyle(shape).fill)
  const crest = page.getByRole('img', { name: 'FriendsDuel' })
  expect(
    await fillOf(crest.getByTestId('crest-shield').locator('rect[fill="var(--outline)"]').first()),
  ).toBe(INK)
  expect(await fillOf(crest.getByTestId('crest-shadow').locator('rect').first())).toBe(INK)

  const ben = await phone(browser)
  await followInvitation(ben, page)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(page, 'Blau')).toHaveText(['Ben'])
  await addSurveyBoard(page, { questions: 1, boardSize: 3, stealEnabled: false })
  await page.getByRole('button', { name: 'Abend starten' }).click()
  await roundStartBandPlayed({ number: 1, count: 1 }, { Fernseher: screen })
  const buzzer = page.getByRole('button', { name: 'Buzzer' })
  await expect(buzzer).toHaveCSS('box-shadow', /rgb\(17, 17, 17\) 0px 0px 0px 6px/)

  await buzzer.click()
  await page.getByLabel('Antwort', { exact: true }).fill('Zzzz Quatsch')
  await page.getByRole('button', { name: 'Abschicken' }).click()
  await page.getByRole('button', { name: 'Doch richtig' }).click()
  await page
    .getByRole('group', { name: 'Doch richtig' })
    .getByRole('button', { name: 'Platz 1' })
    .click()
  await page.getByLabel('Antwort', { exact: true }).fill('Zzzz Strike')
  await page.getByRole('button', { name: 'Abschicken' }).click()
  expect(await strokeOf(screen.getByTestId('strike-flash').locator('path').first())).toBe(INK)
})

test('Comic-Pop outlines the colour swatches of the figure in black and keeps a dark veil behind the room menu', async ({
  page,
  browser,
}) => {
  await openRoomInComicPop(page)
  const ben = await phone(browser)
  await followInvitation(ben, page)
  await expect(ben.locator('html')).toHaveAttribute('data-look', 'comic-pop')

  const kit = await openFigureDialog(ben)
  const swatch = kit.getByRole('group', { name: 'Haarfarbe' }).locator('label').first()
  await expect(swatch).toHaveCSS('border-top-color', INK)

  await openSettings(page, 'Raum')
  const veil = page.locator('body > [data-state="open"]:not(.settings-menu)')
  await expect(veil).toHaveCSS('background-color', DARK_VEIL)
})

test('Comic-Pop keeps the television free of the studio of Primetime: no riser below the figures, no hexagons on the board and no cut corners', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const screen = await (
    await device(browser, { viewport: { width: 1920, height: 1080 } })
  ).newPage()
  await openRoomInComicPop(anna)
  const ben = await phone(browser)
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await watchOn(screen, anna)
  await addSurveyBoard(anna, { questions: 1, boardSize: 3, stealEnabled: false })
  await anna.getByRole('button', { name: 'Abend starten' }).click()
  await roundStartBandPlayed({ number: 1, count: 1 }, { Fernseher: screen })

  for (const riser of await screen.getByTestId('podium-riser').all()) {
    await expect(riser).toBeHidden()
  }
  const board = screen.getByRole('list', { name: 'Brett' })
  await expect(board.getByText('1', { exact: true })).toHaveCSS('clip-path', 'none')
  await expect(screen.getByTestId('round-view').getByRole('heading', { level: 2 })).toHaveCSS(
    'clip-path',
    'none',
  )
  for (const desk of await screen.getByTestId('podium-desk').all()) {
    await expect(desk).toHaveCSS('clip-path', 'none')
  }
})

test('Comic-Pop shows logo, room code and the round on the television as before, without the head bar of Primetime', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const screen = await (
    await device(browser, { viewport: { width: 1920, height: 1080 } })
  ).newPage()
  await openRoomInComicPop(anna)
  const code = (await roomCode(anna).textContent())!
  const ben = await phone(browser)
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await watchOn(screen, anna)
  await addTestRound(anna, 30)
  await anna.getByRole('button', { name: 'Abend starten' }).click()

  await expect(
    screen.getByTestId('round-head').getByText('Runde 1 von 1', { exact: true }),
  ).toBeVisible()
  await expect(screen.getByRole('region', { name: 'Raum-Code' })).toHaveText(`Raum-Code${code}`)
  await expect(screen.getByRole('img', { name: 'FriendsDuel' })).toBeVisible()
  await expect(screen.getByTestId('broadcast-bar')).toHaveCount(0)
})

test('Comic-Pop keeps the phone of a survey board round as before: the board in one column and the buzzer in its usual size', async ({
  browser,
}) => {
  const anna = await phone(browser, { viewport: { width: 390, height: 844 } })
  await openRoomInComicPop(anna)
  const ben = await phone(browser)
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await addSurveyBoard(anna, { questions: 1, boardSize: 4, stealEnabled: false })
  await anna.getByRole('button', { name: 'Abend starten' }).click()

  const slots = anna.getByRole('list', { name: 'Brett' }).getByRole('listitem')
  await expect(slots).toHaveCount(4)
  const first = (await slots.nth(0).boundingBox())!
  const second = (await slots.nth(1).boundingBox())!
  expect(second.y).toBeGreaterThan(first.y + first.height / 2)
  expect(second.x).toBeCloseTo(first.x, 0)
  const buzzer = anna.getByRole('button', { name: 'Buzzer' })
  await expect(buzzer).toHaveCSS('width', '160px')
})
