import { expect, test } from '@playwright/test'
import {
  addTestRound,
  closeOpenDevices,
  closeSettings,
  followInvitation,
  joinRoom,
  openRoom,
  openSettings,
  phone,
  playersIn,
  playlistOf,
  roomCode,
  settingsMenuOf,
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
  await menu.getByLabel('Rundentyp').selectOption({ label: 'Testrunde' })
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

test('when the room admin hands the role to Ben, the menu closes for Anna and is offered to Ben', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  const menu = await openSettings(anna, 'Spieler')

  await menu.getByRole('button', { name: 'Ben zum Raum-Admin machen' }).click()

  await expect(settingsMenuOf(anna)).toHaveCount(0)
  await expect(anna.getByRole('button', { name: 'Einstellungen' })).toHaveCount(0)
  await expect(ben.getByRole('button', { name: 'Einstellungen' })).toBeVisible()
  await openSettings(ben, 'Spieler')
  await expect(
    settingsMenuOf(ben).getByRole('button', { name: 'Anna zum Raum-Admin machen' }),
  ).toBeVisible()
})

test('the room admin closes the room only after confirming, which sends players and television to the start page', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  const tv = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  const code = (await roomCode(anna).textContent())!
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await followInvitation(tv, anna)
  await tv.getByRole('button', { name: 'Zuschauen' }).click()
  await expect(tv.getByRole('main', { name: 'Zuschaueransicht' })).toBeVisible()
  const menu = await openSettings(anna, 'Raum')

  await menu.getByRole('button', { name: 'Raum schließen' }).click()
  await menu.getByRole('button', { name: 'Abbrechen' }).click()
  await expect(menu.getByRole('button', { name: 'Raum schließen' })).toBeVisible()
  await expect(playersIn(ben, 'Rot')).toHaveText(['Anna'])

  await menu.getByRole('button', { name: 'Raum schließen' }).click()
  await menu.getByRole('button', { name: 'Ja, schließen' }).click()

  for (const device of [anna, ben, tv]) {
    await expect(device.getByRole('status')).toHaveText('Dieser Raum wurde geschlossen.')
    await expect(device.getByRole('button', { name: 'Raum eröffnen' })).toBeVisible()
  }
  await ben.getByLabel('Raum-Code').fill(code)
  await ben.getByRole('button', { name: 'Raum suchen' }).click()
  await expect(ben.getByRole('alert')).toHaveText(
    'Diesen Raum gibt es nicht. Prüfe den Code oder eröffne selbst einen Raum.',
  )
})

test('the room admin closes the room in the middle of a round, which ends the evening for everyone', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await addTestRound(anna, 10)
  await anna.getByRole('button', { name: 'Abend starten' }).click()
  await expect(ben.getByRole('button', { name: 'Buzzer' })).toBeVisible()
  const menu = await openSettings(anna, 'Raum')

  await menu.getByRole('button', { name: 'Raum schließen' }).click()
  await menu.getByRole('button', { name: 'Ja, schließen' }).click()

  for (const device of [anna, ben]) {
    await expect(device.getByRole('status')).toHaveText('Dieser Raum wurde geschlossen.')
    await expect(device.getByRole('button', { name: 'Raum eröffnen' })).toBeVisible()
  }
})
