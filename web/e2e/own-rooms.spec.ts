import { expect, test, type Page } from '@playwright/test'
import {
  closeOpenDevices,
  device,
  followInvitation,
  joinRoom,
  phone,
  playersIn,
  register,
  uniqueUsername,
} from './lobby'
import { expectNoHorizontalScrolling } from './helpers'

test.afterEach(closeOpenDevices)

const ownRooms = (page: Page) => page.getByRole('region', { name: 'Meine Räume' })

// On the page of the registration: a page loaded anew fills in the saved nickname a little later.
async function openRoomAsMarc(page: Page) {
  await expect(page.getByRole('region', { name: 'Konto' })).toBeVisible()
  await page.getByLabel('Spitzname').fill('Marc')
  await page.getByRole('radio', { name: 'Rot' }).check()
  await page.getByRole('button', { name: 'Raum eröffnen' }).click()
}

async function signIn(page: Page, username: string) {
  await page.goto('/')
  await page.getByLabel('Benutzername').fill(username)
  await page.getByLabel('Passwort').fill('geheim12')
  await page.getByRole('button', { name: 'Anmelden' }).click()
}

test('a signed-in player finds the own room on a laptop, jumps into it and closes it from the phone', async ({
  browser,
}) => {
  const username = uniqueUsername()
  const firstPhone = await phone(browser)
  await register(firstPhone, username, 'geheim12')
  await expect(ownRooms(firstPhone)).toHaveCount(0)
  await openRoomAsMarc(firstPhone)
  const laptop = await (await device(browser, { viewport: { width: 1280, height: 800 } })).newPage()
  await signIn(laptop, username)
  await expect(ownRooms(laptop)).toContainText('Lobby')

  const ben = await phone(browser)
  await followInvitation(ben, firstPhone)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(ownRooms(laptop)).toContainText('Mit Ben', { timeout: 15_000 })
  await ownRooms(laptop)
    .getByRole('button', { name: /reinspringen/ })
    .click()

  await expect(playersIn(laptop, 'Rot')).toHaveText(['Marc'])
  await expect(firstPhone.getByText('auf ein anderes Gerät umgezogen')).toBeVisible()
  await expectNoHorizontalScrolling(firstPhone)

  await ownRooms(firstPhone)
    .getByRole('button', { name: /schließen/ })
    .click()
  await firstPhone.getByRole('button', { name: 'Ja, schließen' }).click()
  await expect(ownRooms(firstPhone)).toHaveCount(0)
  await expect(ben.getByText('Dieser Raum wurde geschlossen.')).toBeVisible()
  await expect(laptop.getByText('Dieser Raum wurde geschlossen.')).toBeVisible()
})

test('jumping into a room from the profile works while the room is open in another tab', async ({
  browser,
}) => {
  const context = await device(browser)
  const tab = await context.newPage()
  await register(tab, uniqueUsername(), 'geheim12')
  await openRoomAsMarc(tab)
  const profile = await context.newPage()
  await profile.goto('/profil')

  await ownRooms(profile)
    .getByRole('button', { name: /reinspringen/ })
    .click()

  await expect(playersIn(profile, 'Rot')).toHaveText(['Marc'])
  await expect(tab.getByText('auf ein anderes Gerät umgezogen')).toBeVisible()
  await profile.reload()
  await expect(playersIn(profile, 'Rot')).toHaveText(['Marc'])
})
