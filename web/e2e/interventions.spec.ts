import { expect, test } from '@playwright/test'
import {
  addTestRound,
  closeOpenDevices,
  followInvitation,
  joinRoom,
  openRoom,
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
