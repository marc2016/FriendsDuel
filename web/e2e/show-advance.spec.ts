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
  startEvening,
} from './lobby'

test.afterEach(closeOpenDevices)

async function estimate(page: Page, digits: string) {
  await page.getByPlaceholder('Deine Schätzung').pressSequentially(digits)
  await page.getByRole('button', { name: 'Abschicken' }).click()
}

test('with "Automatisch weiter" off the show holds after the result of a question until the room admin presses "Weiter"', async ({
  browser,
}) => {
  // Several devices play, so a slow runner needs more than the usual 30 seconds.
  test.setTimeout(60_000)
  const anna = await phone(browser)
  const ben = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])

  const roomMenu = await openSettings(anna, 'Raum')
  const automatic = roomMenu.getByRole('checkbox', { name: 'Automatisch weiter' })
  await expect(automatic).toBeChecked()
  await automatic.click()
  await expect(automatic).not.toBeChecked()
  await closeSettings(anna)
  const playlist = await openSettings(anna, 'Playlist')
  await playlist.getByRole('button', { name: 'Schätzduell hinzufügen' }).click()
  await expect(playlist.getByRole('listitem')).toHaveCount(1)
  await closeSettings(anna)

  await startEvening(anna)
  await expect(ben.getByText(/^Frage 1 von 5/)).toBeVisible()
  await estimate(anna, '100')
  await estimate(ben, '200')
  await expect(ben.getByRole('figure', { name: 'Zahlenstrahl' })).toBeVisible()

  const waiting = "Gleich geht's weiter: Anna (Raum-Admin) drückt „Weiter“."
  await expect(ben.getByRole('status').filter({ hasText: waiting })).toBeVisible({
    timeout: 20_000,
  })
  await expect(ben.getByRole('button', { name: 'Weiter' })).toHaveCount(0)
  await expect(ben.getByText(/^Frage 2 von 5/)).toHaveCount(0)

  await anna.getByRole('button', { name: 'Weiter' }).click()

  for (const page of [anna, ben]) {
    await expect(page.getByText(/^Frage 2 von 5/)).toBeVisible()
    await expect(page.getByRole('status').filter({ hasText: waiting })).toHaveCount(0)
  }
})
