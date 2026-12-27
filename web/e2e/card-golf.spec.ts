import { expect, test, type Page } from '@playwright/test'
import type { CardGolfView } from '../src/generated/messages'
import { expectTextContrastOfAtLeast4_5 } from './helpers'
import {
  chooseLook,
  closeOpenDevices,
  closeSettings,
  device,
  followInvitation,
  joinRoom,
  openRoom,
  openSettings,
  phone,
  roundStartBandOf,
  startEvening,
  watchOn,
} from './lobby'

test.afterEach(closeOpenDevices)

const TELEVISION = { viewport: { width: 1920, height: 1080 } }
const DESKTOP = { viewport: { width: 1440, height: 900 } }

// Set to a folder to keep pictures of the round there, for the pull request and the README.
async function shoot(page: Page, name: string) {
  const folder = process.env.CARD_GOLF_SHOTS
  if (folder) {
    await page.screenshot({ path: `${folder}/${name}.png`, scale: 'device' })
  }
}

const cardsOf = (page: Page) => page.getByRole('list', { name: 'Deine Karten' }).getByRole('button')
const fieldsOf = (page: Page) => page.getByRole('button', { name: /Spalte \d+, Reihe \d+/ })
const overflowOf = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight)

/** Plays the first card up the course, or straight into the cup if it reaches that. */
async function play(page: Page) {
  const before = await cardsOf(page).count()
  if (before > 1) await cardsOf(page).first().click()
  const cup = page.getByRole('button', { name: /^Ins Loch/ })
  await ((await cup.count()) > 0 ? cup : fieldsOf(page).first()).click()
  await expect(cardsOf(page)).toHaveCount(before === 1 ? 5 : before - 1)
}

test('cards bring the ball up the course, stay for the next hole and are only on the own phone', async ({
  browser,
}) => {
  test.setTimeout(150_000)
  const anna = await phone(browser, { deviceScaleFactor: 2 })
  const ben = await (await device(browser, DESKTOP)).newPage()
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await watchOn(screen, anna)
  const menu = await openSettings(anna, 'Playlist')
  await menu.getByRole('button', { name: 'Kartengolf hinzufügen' }).click()
  await expect(menu.getByRole('listitem')).toHaveCount(1)
  await closeSettings(anna)
  await startEvening(anna)

  const stage = screen.getByTestId('round-view')
  await expect(stage.getByText('Loch 1 von 5')).toBeVisible()
  await expect(cardsOf(anna).first()).toBeEnabled({ timeout: 30_000 })
  await expect(cardsOf(anna)).toHaveCount(5)
  await cardsOf(anna).nth(2).click()
  await expect(fieldsOf(anna).first()).toBeVisible()
  await shoot(anna, 'phone-choosing')
  expect(await overflowOf(anna)).toBeLessThanOrEqual(0)
  await cardsOf(ben).nth(1).click()
  await shoot(ben, 'pc-choosing')
  await cardsOf(ben).nth(1).click()
  await cardsOf(anna).nth(2).click()

  await play(anna)
  await expect(anna.getByText('1 Schlag', { exact: true })).toBeVisible()
  await play(ben)
  await expect(stage.getByRole('img', { name: '4 Karten' })).toHaveCount(2)
  await expect(screen.getByRole('list', { name: 'Deine Karten' })).toHaveCount(0)
  await screen.waitForTimeout(1000)
  await shoot(screen, 'tv-playing')

  // Whoever does not get there picks the ball up after the most strokes, so the hole always ends.
  const result = stage.getByText(/gewinnt das Loch|Gleichstand/)
  for (const page of [anna, ben]) {
    for (let stroke = 1; stroke < 9; stroke++) {
      if (
        !(await cardsOf(page)
          .first()
          .isEnabled({ timeout: 1000 })
          .catch(() => false))
      )
        break
      await play(page).catch(() => {})
    }
  }
  await expect(result).toBeVisible({ timeout: 80_000 })
  await shoot(screen, 'tv-result')
  await shoot(anna, 'phone-result')
  expect(await overflowOf(anna)).toBeLessThanOrEqual(0)
})

test('one player alone plays against bots, which bring their balls to the cup', async ({
  browser,
}) => {
  test.setTimeout(120_000)
  const anna = await (await device(browser, DESKTOP)).newPage()
  await anna.goto('/spiele/cardGolf')
  await anna.getByRole('button', { name: 'Mit Bots starten' }).click()

  await expect(cardsOf(anna).first()).toBeEnabled({ timeout: 40_000 })
  await expect(anna.getByText(/^(Ass|Eagle|Birdie|Par|Bogey|Doppelbogey)$/).first()).toBeVisible({
    timeout: 70_000,
  })
  await shoot(anna, 'pc-with-bots')
})

/** The view of ten players who have just finished the hole. */
function withTenPlayersDone(message: string) {
  const changed = JSON.parse(message) as {
    match?: { round?: { content?: Partial<CardGolfView> } | null } | null
  }
  const content = changed.match?.round?.content
  if (!content?.players) return message
  const [own] = content.players
  content.players = Array.from({ length: 10 }, (_, index) => ({
    ...own,
    nickname: index === 0 ? own.nickname : `Benedikt der ${index}.`,
    team: index % 2 === 0 ? 'RED' : 'BLUE',
    strokes: 4,
    state: 'HOLED',
  }))
  content.result = {
    averages: { RED: 4.2, BLUE: 4 },
    winners: ['BLUE'],
    points: { RED: 0, BLUE: 10 },
  }
  return JSON.stringify(changed)
}

test('the result of ten players fits on a phone, and Trickfilm is readable', async ({
  browser,
}) => {
  test.setTimeout(90_000)
  const anna = await phone(browser, { deviceScaleFactor: 2 })
  let crowded = false
  await anna.routeWebSocket(/\/ws$/, (toPage) => {
    toPage
      .connectToServer()
      .onMessage((message) => toPage.send(crowded ? withTenPlayersDone(String(message)) : message))
  })
  await openRoom(anna, 'Anna', 'Rot')
  const ben = await phone(browser)
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  const menu = await openSettings(anna, 'Playlist')
  await menu.getByRole('button', { name: 'Kartengolf hinzufügen' }).click()
  await closeSettings(anna)
  await chooseLook(anna, 'Trickfilm')
  await startEvening(anna)
  await expect(roundStartBandOf(anna)).toHaveCount(0, { timeout: 20_000 })
  await cardsOf(anna).nth(3).click()
  await expectTextContrastOfAtLeast4_5(anna)
  await shoot(anna, 'phone-animated')

  crowded = true
  await fieldsOf(anna).first().click()
  await expect(anna.getByRole('list', { name: 'Schläge' }).getByRole('listitem')).toHaveCount(10)
  await anna.waitForTimeout(1000)
  await shoot(anna, 'phone-ten-players')
  expect(await overflowOf(anna)).toBeLessThanOrEqual(0)
})
