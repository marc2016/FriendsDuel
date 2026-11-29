import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test'
import {
  addTestRound,
  followInvitation,
  joinRoom,
  openRoom,
  playersIn,
  roomCode,
  scoreboardOf,
} from './lobby'

const DEEP_BLUE_STAGE = 'rgb(11, 19, 64)'
const TEAM_RED = 'rgb(255, 59, 59)'
const TEAM_BLUE = 'rgb(39, 196, 255)'
const GOLD = 'rgb(255, 200, 61)'
const SPRINGY = 'cubic-bezier(0.2, 1.6, 0.4, 1)'

const openDevices: BrowserContext[] = []

test.afterEach(async () => {
  for (const device of openDevices.splice(0)) {
    await device.close()
  }
})

async function expectNoHorizontalScrolling(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(overflow).toBe(0)
}

async function startEveningOfAnnaAndBen(anna: Page, browser: Browser, roundPoints: number[]) {
  const deviceOfBen = await browser.newContext()
  openDevices.push(deviceOfBen)
  const ben = await deviceOfBen.newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  for (const points of roundPoints) {
    await addTestRound(anna, points)
  }
  await anna.getByRole('button', { name: 'Abend starten' }).click()
}

async function expectTextContrastOfAtLeast4_5(page: Page) {
  const audit = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze()
  expect(audit.violations).toEqual([])
  expect(audit.incomplete).toEqual([])
  expect(audit.passes.flatMap((rule) => rule.nodes)).not.toHaveLength(0)
}

test('start page is a deep blue stage that fits a 360 × 640 phone with readable text', async ({
  page,
}) => {
  await page.goto('/')

  await expect(page.locator('body')).toHaveCSS('background-color', DEEP_BLUE_STAGE)
  await expect(page.getByText('Rot', { exact: true })).toHaveCSS('border-top-color', TEAM_RED)
  await expect(page.getByText('Blau', { exact: true })).toHaveCSS('border-top-color', TEAM_BLUE)
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)

  await page.getByRole('radio', { name: 'Rot' }).check()
  await page.getByRole('button', { name: 'Raum eröffnen' }).click()
  await expect(page.getByRole('alert')).toBeVisible()
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)
})

test('the main action on the start page shines in gold', async ({ page }) => {
  await page.goto('/')

  const openRoomButton = page.getByRole('button', { name: 'Raum eröffnen' })
  await expect(openRoomButton).toHaveCSS('background-color', GOLD)
  await expect(openRoomButton).toHaveCSS('box-shadow', /rgba\(255, 200, 61/)
})

test('the logo heading the start page is set in the Anton show typeface', async ({ page }) => {
  await page.goto('/')

  await expect(
    page.getByRole('heading', { name: 'FriendsDuel' }).getByRole('img', { name: 'FriendsDuel' }),
  ).toHaveCSS('font-family', /Anton/)
})

test('the logo on start page and lobby floats while animations are on and stands still while they are off', async ({
  page,
  browser,
}) => {
  const deviceWithoutAnimations = await browser.newContext({ reducedMotion: 'reduce' })
  openDevices.push(deviceWithoutAnimations)
  const withoutAnimations = await deviceWithoutAnimations.newPage()
  const logoOn = (onPage: Page) => onPage.getByRole('img', { name: 'FriendsDuel' })

  await page.goto('/')
  await withoutAnimations.goto('/')
  await expect(logoOn(page)).toHaveCSS('animation-name', 'logo-float')
  await expect(logoOn(withoutAnimations)).toHaveCSS('animation-name', 'none')

  await openRoom(page, 'Anna', 'Rot')
  await openRoom(withoutAnimations, 'Ben', 'Blau')
  await expect(roomCode(page)).toBeVisible()
  await expect(roomCode(withoutAnimations)).toBeVisible()
  await expect(logoOn(page)).toHaveCSS('animation-name', 'logo-float')
  await expect(logoOn(withoutAnimations)).toHaveCSS('animation-name', 'none')
})

test('a player appearing in the lobby springs in while animations are on and simply stands there while they are off', async ({
  page,
  browser,
}) => {
  const deviceWithoutAnimations = await browser.newContext({ reducedMotion: 'reduce' })
  const deviceOfCleo = await browser.newContext()
  openDevices.push(deviceWithoutAnimations, deviceOfCleo)
  const withoutAnimations = await deviceWithoutAnimations.newPage()
  const cleo = await deviceOfCleo.newPage()
  await openRoom(page, 'Anna', 'Rot')
  await followInvitation(withoutAnimations, page)
  await joinRoom(withoutAnimations, 'Ben', 'Blau')
  await expect(playersIn(page, 'Blau')).toHaveText(['Ben'])

  await followInvitation(cleo, page)
  await joinRoom(cleo, 'Cleo', 'Rot')

  const seatOfCleoOn = (onPage: Page) => onPage.getByRole('listitem').filter({ hasText: 'Cleo' })
  await expect(seatOfCleoOn(page)).toHaveCSS('animation-name', 'pop')
  await expect(seatOfCleoOn(page)).toHaveCSS('animation-timing-function', SPRINGY)
  await expect(seatOfCleoOn(withoutAnimations)).toHaveCSS('animation-name', 'none')
  await expect(playersIn(withoutAnimations, 'Rot')).toHaveText(['Anna', 'Cleo'])
})

test('lobby is a deep blue stage with both team colours that fits a 360 × 640 phone with readable text', async ({
  page,
}) => {
  await openRoom(page, 'Maximilian-Alexander', 'Blau')
  await expect(roomCode(page)).toBeVisible()

  await expect(page.locator('body')).toHaveCSS('background-color', DEEP_BLUE_STAGE)
  await expect(page.getByRole('region', { name: 'Team Rot' })).toHaveCSS(
    'border-top-color',
    TEAM_RED,
  )
  await expect(page.getByRole('region', { name: 'Team Blau' })).toHaveCSS(
    'border-top-color',
    TEAM_BLUE,
  )
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)
})

test('the room code in the lobby is set in the Anton show typeface', async ({ page }) => {
  await openRoom(page, 'Anna', 'Rot')

  await expect(roomCode(page)).toHaveCSS('font-family', /Anton/)
})

test('the stage lights around the room code chase while animations are on and stand lit while they are off', async ({
  page,
  browser,
}) => {
  const deviceWithoutAnimations = await browser.newContext({ reducedMotion: 'reduce' })
  openDevices.push(deviceWithoutAnimations)
  const withoutAnimations = await deviceWithoutAnimations.newPage()
  await openRoom(page, 'Anna', 'Rot')
  await openRoom(withoutAnimations, 'Ben', 'Blau')

  const lampOf = (onPage: Page) => onPage.getByTestId('stage-lights').locator('.lamp').first()
  await expect(lampOf(page)).toHaveCSS('animation-name', 'lamp-chase')
  await expect(lampOf(withoutAnimations)).toHaveCSS('animation-name', 'none')
  await expect(lampOf(withoutAnimations)).toHaveCSS('opacity', '1')
})

test('join page is a deep blue stage that fits a 360 × 640 phone with readable text', async ({
  page,
  browser,
}) => {
  const deviceOfAnna = await browser.newContext()
  openDevices.push(deviceOfAnna)
  const anna = await deviceOfAnna.newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(page, anna)

  await expect(page.locator('body')).toHaveCSS('background-color', DEEP_BLUE_STAGE)
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)

  await joinRoom(page, 'A', 'Blau')
  await expect(page.getByRole('alert')).toHaveText('Der Spitzname muss 2 bis 20 Zeichen lang sein.')
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)
})

test('the title of the join page is set in the Anton show typeface', async ({ page, browser }) => {
  const deviceOfAnna = await browser.newContext()
  openDevices.push(deviceOfAnna)
  const anna = await deviceOfAnna.newPage()
  await openRoom(anna, 'Anna', 'Rot')

  await followInvitation(page, anna)

  await expect(page.getByRole('heading', { name: /^Raum / })).toHaveCSS('font-family', /Anton/)
})

test('lobby of the room admin with actions on other players fits a 360 × 640 phone with readable text', async ({
  page,
  browser,
}) => {
  const deviceOfBen = await browser.newContext()
  openDevices.push(deviceOfBen)
  const ben = await deviceOfBen.newPage()
  await openRoom(page, 'Anna', 'Rot')
  await followInvitation(ben, page)
  await joinRoom(ben, 'Maximilian-Alexander', 'Blau')

  await expect(page.getByRole('button', { name: 'Maximilian-Alexander entfernen' })).toBeVisible()
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)
})

test('game page shows the points in the Anton show typeface and fits a 360 × 640 phone with readable text', async ({
  page,
  browser,
}) => {
  await startEveningOfAnnaAndBen(page, browser, [30])

  await expect(scoreboardOf(page).getByText('0').first()).toHaveCSS('font-family', /Anton/)
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)
})

test('round break names the next round in the Anton show typeface and fits a 360 × 640 phone with readable text', async ({
  page,
  browser,
}) => {
  await startEveningOfAnnaAndBen(page, browser, [30, 10])

  await page.getByRole('button', { name: 'Buzzer' }).click()

  const upcoming = page.getByRole('region', { name: 'Als Nächstes' })
  await expect(upcoming.getByText('Testrunde')).toHaveCSS('font-family', /Anton/)
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)
})

test('result page announces the winner in the Anton show typeface and fits a 360 × 640 phone with readable text', async ({
  page,
  browser,
}) => {
  await startEveningOfAnnaAndBen(page, browser, [30])

  await page.getByRole('button', { name: 'Buzzer' }).click()

  await expect(page.getByRole('heading', { name: 'Rot gewinnt' })).toHaveCSS('font-family', /Anton/)
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)
})
