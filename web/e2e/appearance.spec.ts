import AxeBuilder from '@axe-core/playwright'
import { expect, test, type BrowserContext, type Page } from '@playwright/test'
import { followInvitation, joinRoom, openRoom, roomCode } from './lobby'

const DARK_STAGE = 'rgb(11, 16, 32)'
const TEAM_RED = 'rgb(217, 38, 56)'
const TEAM_BLUE = 'rgb(37, 99, 235)'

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

async function expectTextContrastOfAtLeast4_5(page: Page) {
  const audit = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze()
  expect(audit.violations).toEqual([])
  expect(audit.incomplete).toEqual([])
  expect(audit.passes.flatMap((rule) => rule.nodes)).not.toHaveLength(0)
}

test('start page is a dark stage that fits a 360 × 640 phone with readable text', async ({
  page,
}) => {
  await page.goto('/')

  await expect(page.locator('body')).toHaveCSS('background-color', DARK_STAGE)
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

test('lobby is a dark stage with both team colours that fits a 360 × 640 phone with readable text', async ({
  page,
}) => {
  await openRoom(page, 'Maximilian-Alexander', 'Blau')
  await expect(roomCode(page)).toBeVisible()

  await expect(page.locator('body')).toHaveCSS('background-color', DARK_STAGE)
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

test('join page is a dark stage that fits a 360 × 640 phone with readable text', async ({
  page,
  browser,
}) => {
  const deviceOfAnna = await browser.newContext()
  openDevices.push(deviceOfAnna)
  const anna = await deviceOfAnna.newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(page, anna)

  await expect(page.locator('body')).toHaveCSS('background-color', DARK_STAGE)
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)

  await joinRoom(page, 'A', 'Blau')
  await expect(page.getByRole('alert')).toHaveText('Der Spitzname muss 2 bis 20 Zeichen lang sein.')
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)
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
