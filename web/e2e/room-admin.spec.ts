import { expect, test, type Browser, type BrowserContext } from '@playwright/test'
import { followInvitation, joinRoom, openRoom, playersIn } from './lobby'

const openDevices: BrowserContext[] = []

test.afterEach(async () => {
  for (const device of openDevices.splice(0)) {
    await device.close()
  }
})

async function phone(browser: Browser) {
  return (await device(browser)).newPage()
}

async function device(browser: Browser) {
  const context = await browser.newContext()
  openDevices.push(context)
  return context
}

test('the room admin removes a player, who lands on the start page with a message', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])

  await anna.getByRole('button', { name: 'Ben entfernen' }).click()

  await expect(ben.getByRole('status')).toHaveText('Der Raum-Admin hat dich aus dem Raum entfernt.')
  await expect(ben.getByRole('button', { name: 'Raum eröffnen' })).toBeVisible()
  await expect(playersIn(anna, 'Blau')).toHaveCount(0)
})

test('the room admin moves a player to the other team for everyone, an ordinary player cannot', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])

  await anna.getByRole('button', { name: 'Ben nach Rot verschieben' }).click()

  await expect(playersIn(anna, 'Rot')).toHaveText(['Anna', 'Ben'])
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
  await expect(ben.getByRole('button', { name: 'Cleo entfernen' })).toBeVisible()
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
  await ben.close()
  await expect(anna.getByRole('listitem').filter({ hasText: 'Ben' })).toContainText('Abwesend')

  await anna.getByRole('button', { name: 'Ben entfernen' }).click()
  await expect(playersIn(anna, 'Blau')).toHaveCount(0)
  const benAgain = await deviceOfBen.newPage()
  await benAgain.goto('/')

  await expect(benAgain.getByRole('status')).toHaveText(
    'Der Raum-Admin hat dich aus dem Raum entfernt.',
  )
  await expect(benAgain.getByRole('button', { name: 'Raum eröffnen' })).toBeVisible()
})
