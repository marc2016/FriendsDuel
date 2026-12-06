import { expect, test, type Page } from '@playwright/test'
import { closeOpenDevices, device, phone } from './lobby'
import { expectNoHorizontalScrolling, expectTextContrastOfAtLeast4_5 } from './helpers'

test.afterEach(closeOpenDevices)

function uniqueUsername() {
  return `e2e_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

async function register(page: Page, username: string, password: string) {
  await page.goto('/')
  await page.getByLabel('Benutzername').fill(username)
  await page.getByLabel('Passwort').fill(password)
  await page.getByRole('button', { name: 'Registrieren' }).click()
}

function account(page: Page) {
  return page.getByRole('region', { name: 'Konto' })
}

test('a player who registers stays signed in after closing and opening the browser again until signing out', async ({
  browser,
}) => {
  const username = uniqueUsername()
  const firstVisit = await device(browser)
  const page = await firstVisit.newPage()
  await register(page, username, 'geheim12')
  await expect(account(page)).toContainText(`Angemeldet als ${username}`)
  const remembered = await firstVisit.storageState()
  await firstVisit.close()

  const reopened = await (await device(browser, { storageState: remembered })).newPage()
  await reopened.goto('/')
  await expect(account(reopened)).toContainText(`Angemeldet als ${username}`)

  await account(reopened).getByRole('button', { name: 'Abmelden' }).click()

  await expect(reopened.getByRole('button', { name: 'Registrieren' })).toBeVisible()
  await expect(reopened.getByRole('button', { name: 'Anmelden' })).toBeVisible()
  await reopened.reload()
  await expect(reopened.getByRole('button', { name: 'Registrieren' })).toBeVisible()
})

test('a registered player signs in on another phone with the username in capitals', async ({
  browser,
}) => {
  const username = uniqueUsername()
  await register(await phone(browser), username, 'geheim12')
  const otherPhone = await phone(browser)
  await otherPhone.goto('/')

  await otherPhone.getByLabel('Benutzername').fill(username.toUpperCase())
  await otherPhone.getByLabel('Passwort').fill('geheim12')
  await otherPhone.getByRole('button', { name: 'Anmelden' }).click()

  await expect(account(otherPhone)).toContainText(`Angemeldet als ${username}`)
})

test('the account parts of the start page fit a 360 × 640 phone with readable text', async ({
  page,
}) => {
  await register(page, 'x', 'kurz')
  await expect(page.getByRole('form', { name: 'Konto' }).getByRole('alert')).toBeVisible()
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)

  await register(page, uniqueUsername(), 'geheim12')
  await expect(account(page)).toBeVisible()
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)
})
