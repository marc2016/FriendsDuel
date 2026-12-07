import { expect, test, type Page } from '@playwright/test'
import { POSTER_APP_PORT } from './fakeTmdb'
import { expectNoHorizontalScrolling, expectTextContrastOfAtLeast4_5 } from './helpers'
import { closeOpenDevices, openRoom, openSettings, phone } from './lobby'
import { SITE_ADMIN_SECRET } from './siteAdminSecret'

// Only the pair with a TMDB key has a database of its own, so switching there changes no other test.
test.use({ baseURL: `http://localhost:${POSTER_APP_PORT}` })
test.afterEach(closeOpenDevices)

async function signInAsSiteAdmin(siteAdmin: Page) {
  await siteAdmin.goto('/admin')
  await siteAdmin.getByLabel('Geheimnis').fill(SITE_ADMIN_SECRET)
  await siteAdmin.getByRole('button', { name: 'Anmelden' }).click()
}

async function testRoundSwitchOf(siteAdmin: Page) {
  await signInAsSiteAdmin(siteAdmin)
  const testRound = siteAdmin
    .getByRole('region', { name: 'Einstellungen' })
    .getByRole('switch', { name: 'Testrunde' })
  await expect(testRound).toBeVisible()
  if ((await testRound.getAttribute('aria-checked')) === 'true') {
    await testRound.click()
  }
  await expect(testRound).not.toBeChecked()
  return testRound
}

test('the test round switched on in the admin area appears in an open lobby without reloading and goes again once switched off', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const siteAdmin = await phone(browser)
  const testRound = await testRoundSwitchOf(siteAdmin)
  await openRoom(anna, 'Anna', 'Rot')
  const offeredTestRound = (await openSettings(anna, 'Playlist'))
    .getByLabel('Rundentyp')
    .locator('option', { hasText: 'Testrunde' })
  await expect(offeredTestRound).toHaveCount(0)

  await testRound.click()

  await expect(testRound).toBeChecked()
  await expect(offeredTestRound).toHaveCount(1)
  await expectNoHorizontalScrolling(siteAdmin)
  await expectTextContrastOfAtLeast4_5(siteAdmin)

  await testRound.click()

  await expect(testRound).not.toBeChecked()
  await expect(offeredTestRound).toHaveCount(0)
  await expectNoHorizontalScrolling(siteAdmin)
  await expectTextContrastOfAtLeast4_5(siteAdmin)
})

test('the site admin sees a key rejected by TMDB at the field and a valid key as set afterwards', async ({
  browser,
}) => {
  const siteAdmin = await phone(browser)
  await signInAsSiteAdmin(siteAdmin)
  const tmdbKey = siteAdmin.getByRole('form', { name: 'TMDB-Schlüssel' })
  const field = tmdbKey.getByLabel('TMDB-API-Schlüssel')

  await field.fill('kein-gueltiger-schluessel')
  await tmdbKey.getByRole('button', { name: 'Speichern' }).click()

  await expect(tmdbKey.getByRole('alert')).toHaveText('TMDB hat diesen Schlüssel nicht angenommen.')
  await expect(field).toHaveValue('')

  await field.fill('fake-tmdb-key')
  await tmdbKey.getByRole('button', { name: 'Speichern' }).click()

  await expect(tmdbKey).toContainText('TMDB-Schlüssel eingerichtet')
  await expect(tmdbKey.getByRole('alert')).toHaveCount(0)
  await expect(field).toHaveValue('')
  await expectNoHorizontalScrolling(siteAdmin)
  await expectTextContrastOfAtLeast4_5(siteAdmin)
})
