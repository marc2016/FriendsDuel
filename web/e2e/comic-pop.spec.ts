import { expect, test, type Browser, type Page } from '@playwright/test'
import { renderedFontsOf, settled } from './helpers'
import {
  addTestRound,
  chooseLook,
  closeOpenDevices,
  followInvitation,
  joinRoom,
  openRoom,
  phone,
  playersIn,
  roomCode,
  scoreboardOf,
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
const TEAM_RED_DESK = 'rgb(230, 57, 70)'
const TEAM_BLUE_DESK = 'rgb(58, 134, 255)'

test('Comic-Pop frames panels with a thick black outline and a black shadow set off to the lower right', async ({
  page,
}) => {
  await openRoomInComicPop(page)

  const frame = page.getByTestId('stage-lights')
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
