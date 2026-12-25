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
  playlistOf,
  startEvening,
} from './lobby'

test.afterEach(closeOpenDevices)

test('the room admin puts the playlist together in the settings menu and every change shows in the lobby of the other phone', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])

  const menu = await openSettings(anna, 'Playlist')
  await expect(menu.getByRole('article', { name: 'Umfragebrett' })).toContainText(
    'Team gegen Team · ca. 10 Min.',
  )
  await menu.getByRole('button', { name: 'Testrunde hinzufügen' }).click()
  await menu.getByRole('button', { name: 'Testrunde hinzufügen' }).click()
  await expect(playlistOf(ben).getByRole('listitem')).toHaveText([
    /Testrunde.*10 Punkte.*×1/,
    /Testrunde.*10 Punkte.*×1/,
  ])

  await menu.getByLabel('Multiplikator Runde 2').selectOption('3')
  await expect(playlistOf(ben).getByRole('listitem').nth(1)).toContainText('×3')

  await menu.getByRole('button', { name: 'Runde 2 nach oben' }).click()
  await expect(playlistOf(ben).getByRole('listitem')).toHaveText([/10 Punkte.*×3/, /10 Punkte.*×1/])

  await menu.getByRole('button', { name: 'Runde 2 entfernen' }).click()
  await expect(playlistOf(ben).getByRole('listitem')).toHaveText([/10 Punkte.*×3/])

  await closeSettings(anna)
  for (const page of [anna, ben]) {
    await expect(playlistOf(page).getByRole('listitem')).toHaveText([/Testrunde.*10 Punkte.*×3/])
    await expect(playlistOf(page).getByText('1. Testrunde')).toBeVisible()
    await expect(playlistOf(page).getByRole('button')).toHaveCount(0)
    await expect(playlistOf(page).getByRole('combobox')).toHaveCount(0)
  }
})

test('once the evening has started, the settings menu only shows the playlist and says that it is fixed', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  const menu = await openSettings(anna, 'Playlist')
  await menu.getByRole('button', { name: 'Testrunde hinzufügen' }).click()
  await menu.getByLabel('Multiplikator Runde 1').selectOption('2')
  await expect(playlistOf(ben).getByRole('listitem')).toHaveText([/×2/])
  await closeSettings(anna)

  await startEvening(anna)
  await expect(ben.getByRole('button', { name: 'Buzzer' })).toBeVisible()
  // Settings opened before the round has reached Anna as well would close with the page below them.
  await expect(anna.getByRole('button', { name: 'Buzzer' })).toBeVisible()
  await openSettings(anna, 'Playlist')

  const section = menu.getByRole('tabpanel', { name: 'Playlist' })
  await expect(section).toContainText('Die Playlist steht während des Abends fest.')
  await expect(section.getByRole('listitem')).toHaveText([/Testrunde.*10 Punkte.*×2/])
  await expect(section.getByRole('button')).toHaveCount(0)
  await expect(section.getByRole('combobox')).toHaveCount(0)
  await expect(ben.getByRole('button', { name: 'Buzzer' })).toBeVisible()
})
