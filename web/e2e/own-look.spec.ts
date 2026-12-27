import { expect, test, type Page } from '@playwright/test'
import {
  chooseLook,
  closeOpenDevices,
  device,
  followInvitation,
  joinRoom,
  openRoom,
  phone,
  playersIn,
} from './lobby'
import { expectNoHorizontalScrolling, expectTextContrastOfAtLeast4_5, settled } from './helpers'

test.afterEach(closeOpenDevices)

async function chooseOwnLook(page: Page, name: string) {
  await page.getByRole('combobox', { name: 'Look' }).selectOption(name)
}

function lookOf(page: Page) {
  return expect(page.locator('html'))
}

test('a player chooses Trickfilm on the start page for the own device only and keeps it in the room and after a reload', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  const screen = await (
    await device(browser, { viewport: { width: 1920, height: 1080 } })
  ).newPage()
  await ben.goto('/')
  await chooseOwnLook(ben, 'Trickfilm')
  await lookOf(ben).toHaveAttribute('data-look', 'animated')
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await followInvitation(screen, anna)
  await screen.getByRole('button', { name: 'Zuschauen' }).click()
  await expect(playersIn(screen, 'Blau')).toHaveText(['Ben'])

  await lookOf(ben).toHaveAttribute('data-look', 'animated')
  await lookOf(anna).toHaveAttribute('data-look', 'pixel')
  await lookOf(screen).toHaveAttribute('data-look', 'pixel')
  await ben.reload()
  await expect(playersIn(ben, 'Blau')).toHaveText(['Ben'])
  await lookOf(ben).toHaveAttribute('data-look', 'animated')

  await ben.getByRole('button', { name: 'Konto' }).click()
  await chooseOwnLook(ben, 'Pixel')
  await ben.getByRole('button', { name: 'Schließen' }).click()
  await chooseLook(anna, 'Trickfilm')
  await lookOf(screen).toHaveAttribute('data-look', 'animated')
  await lookOf(ben).toHaveAttribute('data-look', 'pixel')
})

const SIZES = [
  { width: 360, height: 640 },
  { width: 1280, height: 720 },
]
const PAGES = ['/', '/spiele', '/profil', '/bestenliste']

for (const viewport of SIZES) {
  for (const address of PAGES) {
    test(`${address} is readable in Trickfilm at ${viewport.width} × ${viewport.height} and does not scroll sideways`, async ({
      browser,
    }) => {
      const page = await phone(browser, { viewport })
      await page.goto('/')
      await chooseOwnLook(page, 'Trickfilm')
      await page.goto(address)
      await expect(page.getByRole('heading').first()).toBeVisible()
      await lookOf(page).toHaveAttribute('data-look', 'animated')
      if (address === '/spiele') {
        await expect(page.getByRole('list', { name: 'Spiele' })).toBeVisible()
      }
      await settled(page)

      await expectNoHorizontalScrolling(page)
      await expectTextContrastOfAtLeast4_5(page)
    })
  }
}

test('the start page in Trickfilm fits a small laptop without scrolling', async ({ browser }) => {
  const page = await phone(browser, { viewport: { width: 1280, height: 720 } })
  await page.goto('/')
  await chooseOwnLook(page, 'Trickfilm')
  await lookOf(page).toHaveAttribute('data-look', 'animated')
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight))
    .toBeLessThanOrEqual(0)
})

test('links that look like buttons are round in Trickfilm, like every button', async ({ page }) => {
  await page.goto('/')
  await chooseOwnLook(page, 'Trickfilm')
  const radiusOf = (role: 'link' | 'button', name: string) =>
    page.getByRole(role, { name }).evaluate((element) => getComputedStyle(element).borderRadius)

  expect(await radiusOf('link', 'Spielebibliothek')).toBe(await radiusOf('button', 'Raum eröffnen'))
})
