import { expect, test, type Page } from '@playwright/test'
import {
  closeOpenDevices,
  closeSettings,
  followInvitation,
  joinRoom,
  openRoom,
  openSettings,
  phone,
  playersIn,
  pressInMenu,
  roomCode,
  roundStartBandOf,
  startEvening,
} from './lobby'
import { expectNoHorizontalScrolling, expectTextContrastOfAtLeast4_5 } from './helpers'
import { SITE_ADMIN_SECRET } from './siteAdminSecret'

test.afterEach(closeOpenDevices)

const PHONE = { viewport: { width: 375, height: 667 } }

async function openReports(page: Page) {
  await page.goto('/admin')
  await page.getByLabel('Geheimnis').fill(SITE_ADMIN_SECRET)
  await page.getByRole('button', { name: 'Anmelden', exact: true }).click()
  await page.getByRole('button', { name: /^Meldungen/ }).click()
}

test('a player reports the question on the phone, and the super admin finds it and settles it', async ({
  browser,
}) => {
  test.slow()
  const anna = await phone(browser, PHONE)
  const ben = await phone(browser, PHONE)
  await openRoom(anna, 'Anna', 'Rot')
  const code = (await roomCode(anna).textContent())!
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  const settings = await openSettings(anna, 'Playlist')
  await settings.getByRole('button', { name: 'Schätzduell hinzufügen', exact: true }).click()
  await expect(settings.getByRole('listitem')).toHaveCount(1)
  await closeSettings(anna)
  await startEvening(anna)
  await expect(ben.locator('.own-game')).toBeVisible()

  await pressInMenu(ben, 'Problem melden')
  const form = ben.getByRole('dialog', { name: 'Problem melden' })
  await expect(form.getByRole('radio', { name: /Frage oder Antwort/ })).toBeChecked()
  expect(await form.evaluate((panel) => panel.scrollHeight - panel.clientHeight)).toBe(0)
  await expect(roundStartBandOf(ben)).toHaveCount(0)
  await expectTextContrastOfAtLeast4_5(ben)
  await form.getByRole('textbox').fill('Die Zahl ist veraltet.')
  await form.getByRole('button', { name: 'Meldung senden' }).click()
  await expect(form.getByRole('status')).toHaveText('Danke, deine Meldung ist angekommen.')
  await form.getByRole('button', { name: 'Weiterspielen' }).click()
  await expect(form).toHaveCount(0)
  await expect(ben.locator('.own-game')).toBeVisible()

  const superAdmin = await phone(browser, PHONE)
  await openReports(superAdmin)
  const report = superAdmin.getByRole('listitem').filter({ hasText: `Ben in Raum ${code}` })
  await expect(report).toContainText('Die Zahl ist veraltet.')
  await expect(report).toContainText('Schätzduell')
  await expect(report).toContainText('Wird gezeigt, sobald die Runde vorbei ist.')
  await expectNoHorizontalScrolling(superAdmin)

  await pressInMenu(anna, 'Runde überspringen')
  await expect(report).toContainText(/\(est-.+\)/, { timeout: 20_000 })

  await report.getByRole('button', { name: 'Als erledigt markieren' }).click()
  await expect(report).toHaveCount(0)
  await superAdmin.getByRole('button', { name: 'Erledigt', exact: true }).click()
  await expect(report.getByRole('button', { name: 'Wieder öffnen' })).toBeVisible()

  await report.getByRole('button', { name: 'Eintrag bearbeiten' }).click()
  await expect(superAdmin.getByLabel('Frage', { exact: true })).not.toHaveValue('')
})

test('on a large screen the flag in the bar opens the form, without a question in the lobby', async ({
  browser,
}) => {
  const anna = await phone(browser, { viewport: { width: 1280, height: 720 } })
  await openRoom(anna, 'Anna', 'Rot')

  await anna.getByRole('button', { name: 'Problem melden' }).click()

  const form = anna.getByRole('dialog', { name: 'Problem melden' })
  await expect(form.getByRole('radio')).toHaveCount(2)
  await expect(form.getByRole('button', { name: 'Meldung senden' })).toBeDisabled()
  await form.getByRole('button', { name: 'Schließen' }).click()
  await expect(form).toHaveCount(0)
})
