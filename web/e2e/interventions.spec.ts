import { expect, test } from '@playwright/test'
import {
  addTestRound,
  closeOpenDevices,
  followInvitation,
  joinRoom,
  openRoom,
  openSettings,
  phone,
  playersIn,
} from './lobby'

test.afterEach(closeOpenDevices)

const CONTROL_BAR = { name: 'Bedienleiste Raum-Admin' }

test('only the room admin has the control bar and pauses the evening for everyone', async ({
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

  await expect(ben.getByRole('region', CONTROL_BAR)).toHaveCount(0)
  await anna.getByRole('region', CONTROL_BAR).getByRole('button', { name: 'Anhalten' }).click()

  for (const page of [anna, ben]) {
    await expect(page.getByRole('status')).toHaveText('Das Spiel ist angehalten.')
    await expect(page.getByRole('button', { name: 'Buzzer' })).toHaveCount(0)
  }
  await anna.getByRole('button', { name: 'Fortsetzen' }).click()
  await expect(ben.getByRole('button', { name: 'Buzzer' })).toBeVisible()
})

test('once the role has moved on, the control bar appears for the new room admin', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  const cleo = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await followInvitation(cleo, anna)
  await joinRoom(cleo, 'Cleo', 'Rot')
  await expect(playersIn(ben, 'Rot')).toHaveText(['Anna', 'Cleo'])
  await anna.getByRole('button', { name: 'Raum verlassen' }).click()
  await expect(ben.getByRole('listitem').filter({ hasText: 'Raum-Admin' })).toHaveText(/Ben/)

  await addTestRound(ben, 10)
  await ben.getByRole('button', { name: 'Abend starten' }).click()

  await expect(ben.getByRole('region', CONTROL_BAR)).toBeVisible()
  await expect(cleo.getByRole('button', { name: 'Buzzer' })).toBeVisible()
  await expect(cleo.getByRole('region', CONTROL_BAR)).toHaveCount(0)
})

test('during a round the room admin finds all sections in the settings menu, cannot move a player there but removes one, while the round runs on for the others and neither player nor television has the menu', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  const cleo = await phone(browser)
  const screen = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await followInvitation(cleo, anna)
  await joinRoom(cleo, 'Cleo', 'Blau')
  await followInvitation(screen, anna)
  await screen.getByRole('button', { name: 'Zuschauen' }).click()
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben', 'Cleo'])
  await addTestRound(anna, 10)
  await anna.getByRole('button', { name: 'Abend starten' }).click()
  await expect(ben.getByRole('button', { name: 'Buzzer' })).toBeVisible()

  await expect(screen.getByText('Wer buzzert zuerst?')).toBeVisible()

  const menu = await openSettings(anna, 'Spieler')

  await expect(menu.getByRole('tab')).toHaveText([
    'Raum',
    'Playlist',
    'Spiele',
    'Spieler',
    'Punkte',
  ])
  for (const page of [ben, screen]) {
    await expect(page.getByRole('button', { name: 'Einstellungen' })).toHaveCount(0)
  }
  await expect(menu.getByRole('button', { name: 'Ben nach Rot verschieben' })).toBeDisabled()
  await expect(menu).toContainText('Spieler lassen sich erst nach der Runde verschieben.')
  await expect(ben.getByRole('button', { name: 'Buzzer' })).toBeVisible()
  await menu.getByRole('button', { name: 'Cleo entfernen' }).click()
  await expect(cleo.getByRole('status')).toHaveText(
    'Der Raum-Admin hat dich aus dem Raum entfernt.',
  )
  await expect(menu.getByRole('region', { name: 'Spieler Blau' })).not.toContainText('Cleo')
  await expect(ben.getByRole('button', { name: 'Buzzer' })).toBeVisible()
})
