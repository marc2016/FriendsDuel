import { expect, test, type Page } from '@playwright/test'
import { closeOpenDevices, followInvitation, phone, pressInMenu } from './lobby'
import { expectNoHorizontalScrolling } from './helpers'

test.afterEach(closeOpenDevices)

const PC = { viewport: { width: 1280, height: 720 } }

function filterOver(page: Page) {
  return page.evaluate(() => getComputedStyle(document.body, '::after').content !== 'none')
}

async function register(page: Page, username: string) {
  const dialog = page.getByRole('dialog', { name: 'Konto' })
  await dialog.getByLabel('Benutzername').fill(username)
  await dialog.getByLabel('Passwort').fill('geheim12')
  await dialog.getByRole('button', { name: 'Registrieren' }).click()
  await expect(dialog).toContainText(`Angemeldet als ${username}`)
}

async function switchFilterOff(page: Page) {
  expect(await filterOver(page)).toBe(true)
  await page.getByRole('checkbox', { name: 'CRT-Filter' }).click()
  expect(await filterOver(page)).toBe(false)
  await page.getByRole('button', { name: 'Schließen' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
}

const uniqueUsername = () => `quick_${Math.random().toString(36).slice(2, 10)}`

for (const [name, options] of Object.entries({ phone: undefined, PC })) {
  test(`a friend with the link of a quick game signs in and switches the CRT filter off before joining on a ${name}`, async ({
    browser,
  }) => {
    const anna = await phone(browser)
    const ben = await phone(browser, options)
    await anna.goto('/spiele/estimationDuel')
    await anna.getByRole('button', { name: 'Schnelles Spiel eröffnen' }).click()
    await followInvitation(ben, anna)

    await ben.getByRole('button', { name: 'Konto' }).click()
    const username = uniqueUsername()
    await register(ben, username)
    await switchFilterOff(ben)

    await expect(ben.getByRole('textbox', { name: 'Spitzname' })).toHaveValue(username)
    await expectNoHorizontalScrolling(ben)
  })

  test(`a player reaches account and CRT filter from the library into a running game and its break on a ${name}`, async ({
    browser,
  }) => {
    const anna = await phone(browser, options)
    await anna.goto('/spiele')
    await expect(anna.getByRole('button', { name: 'Konto' })).toBeVisible()
    await anna.goto('/spiele/estimationDuel')
    await expect(anna.getByRole('button', { name: 'Konto' })).toBeVisible()
    await anna.getByRole('button', { name: 'Mit Bots starten' }).click()
    await expect(anna.getByText(/^Runde 1 von/).first()).toBeVisible()

    await pressInMenu(anna, 'Konto')
    await register(anna, uniqueUsername())
    await switchFilterOff(anna)
    await expectNoHorizontalScrolling(anna)

    await pressInMenu(anna, 'Anhalten')
    await expect(anna.getByRole('button', { name: 'Fortsetzen' })).toBeVisible()
    await pressInMenu(anna, 'Konto')
    await expect(anna.getByRole('checkbox', { name: 'CRT-Filter' })).not.toBeChecked()
  })
}

test('the account fits on the wall of a running game on a tablet', async ({ browser }) => {
  const anna = await phone(browser, { viewport: { width: 768, height: 1024 } })
  await anna.goto('/spiele/estimationDuel')
  await anna.getByRole('button', { name: 'Mit Bots starten' }).click()

  await expect(
    anna.getByTestId('studio-wall').getByRole('button', { name: 'Konto' }),
  ).toBeInViewport({ ratio: 1 })
  await expectNoHorizontalScrolling(anna)
})
