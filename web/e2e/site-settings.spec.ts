import { expect, test, type Page } from '@playwright/test'
import { POSTER_APP_PORT } from './fakeTmdb'
import { expectNoHorizontalScrolling, expectTextContrastOfAtLeast4_5 } from './helpers'
import { closeOpenDevices, openRoom, openSettings, phone } from './lobby'
import { SITE_ADMIN_SECRET } from './siteAdminSecret'

// Only the pair with a TMDB key has a database of its own, so switching there changes no other test.
test.use({ baseURL: `http://localhost:${POSTER_APP_PORT}` })
test.afterEach(closeOpenDevices)

async function signInAsSiteAdmin(siteAdmin: Page, area: 'Spiele' | 'Einstellungen') {
  await siteAdmin.goto('/admin')
  await siteAdmin.getByLabel('Geheimnis').fill(SITE_ADMIN_SECRET)
  await siteAdmin.getByRole('button', { name: 'Anmelden', exact: true }).click()
  await siteAdmin.getByRole('button', { name: area, exact: true }).click()
}

async function testRoundSwitchOf(siteAdmin: Page) {
  await signInAsSiteAdmin(siteAdmin, 'Spiele')
  const testRound = siteAdmin
    .getByRole('region', { name: 'Spiele' })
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
  const offeredTestRound = (await openSettings(anna, 'Playlist')).getByRole('button', {
    name: 'Testrunde hinzufügen',
  })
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
  await signInAsSiteAdmin(siteAdmin, 'Einstellungen')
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

test('with a language model set up and switched on, room admins bring in thinking bots, and without one they cannot', async ({
  browser,
}) => {
  const siteAdmin = await phone(browser)
  const anna = await phone(browser)
  await signInAsSiteAdmin(siteAdmin, 'Einstellungen')
  const settings = siteAdmin.getByRole('region', { name: 'Einstellungen' })
  const model = settings.getByRole('form', { name: 'Sprachmodell' })
  const thinkingBots = settings.getByRole('switch', { name: 'KI-Bots' })
  await expect(model).toBeVisible()

  await model.getByLabel('Adresse', { exact: true }).fill('ftp://nirgends')
  await model.getByLabel('Modell', { exact: true }).fill('klein')
  await model.getByRole('button', { name: 'Sprachmodell speichern' }).click()
  await expect(model.getByRole('alert')).toContainText('http:// oder https://')

  await model.getByLabel('Adresse', { exact: true }).fill('http://localhost:9/v1')
  await model.getByLabel('API-Schlüssel').fill('geheim')
  await model.getByRole('button', { name: 'Sprachmodell speichern' }).click()
  await expect(model).toContainText('Eingerichtet: klein bei http://localhost:9/v1')
  await expect(model.getByLabel('API-Schlüssel')).toHaveValue('')
  if ((await thinkingBots.getAttribute('aria-checked')) !== 'true') await thinkingBots.click()
  await expect(thinkingBots).toBeChecked()
  await expectNoHorizontalScrolling(siteAdmin)
  await expectTextContrastOfAtLeast4_5(siteAdmin)

  await openRoom(anna, 'Anna', 'Rot')
  const players = await openSettings(anna, 'Spieler')
  const addBot = players.getByRole('region', { name: 'Bot dazuholen' })
  await addBot.getByRole('button', { name: 'KI Quiz-Ass' }).click()
  await addBot.getByRole('button', { name: 'Bot hinzufügen' }).click()
  await expect(players.getByText('Bot · KI · Quiz-Ass')).toBeVisible()

  await model.getByRole('button', { name: 'Sprachmodell entfernen' }).click()
  await expect(model).toContainText('Kein Sprachmodell eingerichtet.')
  await expect(addBot.getByRole('group', { name: 'KI-Bots' })).toHaveCount(0)
  await thinkingBots.click()
  await expect(thinkingBots).not.toBeChecked()
})
