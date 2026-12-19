import { expect, test } from '@playwright/test'
import {
  closeOpenDevices,
  device,
  followInvitation,
  joinRoom,
  openRoom,
  openSettings,
  phone,
  playersIn,
  rememberedSeat,
  roomCode,
} from './lobby'

test.afterEach(closeOpenDevices)

test('only the room admin is offered the settings menu, neither the other player nor the television', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  const screen = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await followInvitation(screen, anna)
  await screen.getByRole('button', { name: 'Zuschauen' }).click()
  await expect(screen.getByRole('main', { name: 'Zuschaueransicht' })).toBeVisible()
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])

  const menu = await openSettings(anna, 'Raum')

  await expect(menu.getByRole('tab')).toHaveText([
    'Raum',
    'Playlist',
    'Spiele',
    'Spieler',
    'Punkte',
  ])
  await expect(menu.getByRole('tabpanel', { name: 'Raum' })).toContainText(
    (await roomCode(ben).textContent())!,
  )
  for (const page of [ben, screen]) {
    await expect(page.getByRole('button', { name: 'Einstellungen' })).toHaveCount(0)
  }
})

test('the room admin removes a player in the settings menu, who lands on the start page with a message', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])

  const menu = await openSettings(anna, 'Spieler')
  await menu.getByRole('button', { name: 'Ben entfernen' }).click()

  await expect(ben.getByRole('status')).toHaveText('Der Raum-Admin hat dich aus dem Raum entfernt.')
  await expect(ben.getByRole('button', { name: 'Raum eröffnen' })).toBeVisible()
  await expect(menu.getByRole('region', { name: 'Spieler Blau' })).not.toContainText('Ben')
})

test('the room admin moves a player to the other team for everyone in the settings menu, the lobby offers no such controls', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])

  for (const team of ['Team Rot', 'Team Blau']) {
    await expect(
      anna
        .getByRole('region', { name: team })
        .getByRole('button', { name: /entfernen|verschieben/ }),
    ).toHaveCount(0)
  }

  const menu = await openSettings(anna, 'Spieler')
  await menu.getByRole('button', { name: 'Ben nach Rot verschieben' }).click()

  await expect(menu.getByRole('region', { name: 'Spieler Rot' })).toContainText('Ben')
  await expect(playersIn(ben, 'Rot')).toHaveText(['Anna', 'Ben'])
  await expect(ben.getByRole('button', { name: /entfernen|verschieben/ })).toHaveCount(0)
})

test('when the room admin leaves the lobby, the player longest in the room becomes room admin for everyone', async ({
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

  for (const page of [ben, cleo]) {
    await expect(page.getByRole('listitem').filter({ hasText: 'Raum-Admin' })).toHaveText(/Ben/)
  }
  await expect(anna.getByRole('button', { name: 'Einstellungen' })).toHaveCount(0)
  const menuOfBen = await openSettings(ben, 'Spieler')
  await expect(menuOfBen.getByRole('button', { name: 'Cleo entfernen' })).toBeVisible()
  await expect(cleo.getByRole('button', { name: 'Einstellungen' })).toHaveCount(0)
})

test('a player removed while away lands on the start page with the message once the browser returns', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const deviceOfBen = await device(browser)
  const ben = await deviceOfBen.newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await rememberedSeat(ben)
  await ben.close()
  await expect(anna.getByRole('listitem').filter({ hasText: 'Ben' })).toContainText('Abwesend')

  const menu = await openSettings(anna, 'Spieler')
  await menu.getByRole('button', { name: 'Ben entfernen' }).click()
  await expect(menu.getByRole('region', { name: 'Spieler Blau' })).not.toContainText('Ben')
  const benAgain = await deviceOfBen.newPage()
  await benAgain.goto('/')

  await expect(benAgain.getByRole('status')).toHaveText(
    'Der Raum-Admin hat dich aus dem Raum entfernt.',
  )
  await expect(benAgain.getByRole('button', { name: 'Raum eröffnen' })).toBeVisible()
})
