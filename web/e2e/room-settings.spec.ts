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
} from './lobby'

test.afterEach(closeOpenDevices)

test('the room admin changes the points of a test round in the section Spiele and every lobby shows the new summary', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  const menu = await openSettings(anna, 'Playlist')
  await menu.getByRole('button', { name: 'Zur Playlist hinzufügen' }).click()
  await expect(playlistOf(ben).getByRole('listitem')).toHaveText([/Testrunde.*10 Punkte/])

  await menu.getByRole('tab', { name: 'Spiele', exact: true }).click()
  const round = menu.getByRole('tabpanel', { name: 'Spiele', exact: true }).getByRole('listitem')
  await expect(round).toContainText('Runde 1 · Testrunde')
  await round.getByLabel('Punkte').fill('30')
  await round.getByRole('button', { name: 'Runde 1 übernehmen' }).click()

  await expect(playlistOf(ben).getByRole('listitem')).toHaveText([/Testrunde.*30 Punkte/])
  await closeSettings(anna)
  await expect(playlistOf(anna).getByRole('listitem')).toHaveText([/Testrunde.*30 Punkte/])
})
