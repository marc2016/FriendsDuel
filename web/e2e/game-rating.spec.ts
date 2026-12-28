import { expect, test } from '@playwright/test'
import {
  closeOpenDevices,
  closeSettings,
  followInvitation,
  joinRoom,
  openRoom,
  openSettings,
  phone,
  playersIn,
  startEvening,
} from './lobby'
import { SITE_ADMIN_SECRET } from './siteAdminSecret'

test.afterEach(closeOpenDevices)

test('with "Spiele bewerten" on every player rates the game after it, and the admin area shows the average', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  const playlist = await openSettings(anna, 'Playlist')
  for (const count of [1, 2]) {
    await playlist.getByRole('button', { name: 'Testrunde hinzufügen' }).click()
    await expect(playlist.getByRole('listitem')).toHaveCount(count)
  }
  await closeSettings(anna)
  const games = await openSettings(anna, 'Spiele')
  const asked = games.getByRole('checkbox', { name: 'Spiele bewerten' })
  await expect(asked).not.toBeChecked()
  await asked.click()
  await expect(asked).toBeChecked()
  await games.getByLabel('Anzeigedauer in Sekunden').fill('30')
  await closeSettings(anna)

  await startEvening(anna)
  await ben.getByRole('button', { name: 'Buzzer' }).click()

  const rating = { name: 'Wie war „Testrunde“?' }
  for (const page of [anna, ben]) {
    await expect(page.getByRole('dialog', rating)).toBeVisible()
  }
  await ben.getByRole('button', { name: '4 Sterne' }).click()
  await expect(ben.getByRole('dialog', rating)).toHaveCount(0)
  await expect(anna.getByRole('dialog', rating)).toBeVisible()
  await anna.getByRole('button', { name: 'Nicht bewerten' }).click()
  await expect(anna.getByRole('dialog', rating)).toHaveCount(0)

  const admin = await phone(browser)
  await admin.goto('/admin')
  await admin.getByLabel('Geheimnis').fill(SITE_ADMIN_SECRET)
  await admin.getByRole('button', { name: 'Anmelden', exact: true }).click()
  await admin.getByRole('button', { name: 'Spiele', exact: true }).click()
  await expect(admin.getByText(/^\d,\d von 5$/).first()).toBeVisible()
})
