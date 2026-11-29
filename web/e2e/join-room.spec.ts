import { expect, test, type Browser, type BrowserContext } from '@playwright/test'
import { followInvitation, joinRoom, openRoom, playersIn, roomCode } from './lobby'

const openDevices: BrowserContext[] = []

test.afterEach(async () => {
  for (const device of openDevices.splice(0)) {
    await device.close()
  }
})

async function visitor(browser: Browser) {
  const device = await browser.newContext()
  openDevices.push(device)
  return device.newPage()
}

async function openRoomAsAnna(browser: Browser) {
  const anna = await visitor(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await expect(roomCode(anna)).toBeVisible()
  return { anna, code: (await roomCode(anna).textContent())! }
}

test('invitation link and typed code in lower case lead to the same room, and both browsers show the same lobby', async ({
  browser,
}) => {
  const { anna, code } = await openRoomAsAnna(browser)
  const ben = await visitor(browser)
  const cleo = await visitor(browser)

  await followInvitation(ben, anna)
  await expect(ben.getByRole('heading', { name: `Raum ${code}` })).toBeVisible()
  await expect(ben.getByLabel('Raum-Code')).toHaveCount(0)
  await joinRoom(ben, 'Ben', 'Blau')

  await cleo.goto('/')
  await cleo.getByLabel('Raum-Code').fill(code.toLowerCase())
  await cleo.getByRole('button', { name: 'Raum suchen' }).click()
  await expect(cleo.getByRole('heading', { name: `Raum ${code}` })).toBeVisible()
  await joinRoom(cleo, 'Cleo', 'Rot')

  for (const page of [anna, ben, cleo]) {
    await expect(roomCode(page)).toHaveText(code)
    await expect(playersIn(page, 'Rot')).toHaveText(['Anna', 'Cleo'])
    await expect(playersIn(page, 'Blau')).toHaveText(['Ben'])
  }
})

test('a made-up code, typed or in a link, is answered with a message that leaves both ways out open', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByLabel('Raum-Code').fill('NOROOM')
  await page.getByRole('button', { name: 'Raum suchen' }).click()

  await expect(page.getByRole('alert')).toHaveText(
    'Diesen Raum gibt es nicht. Prüfe den Code oder eröffne selbst einen Raum.',
  )
  await expect(page.getByLabel('Raum-Code')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Raum eröffnen' })).toBeVisible()

  await page.goto('/r/NOROOM')

  await expect(page.getByRole('alert')).toHaveText(
    'Diesen Raum gibt es nicht. Prüfe den Code oder eröffne selbst einen Raum.',
  )
  await expect(page.getByLabel('Raum-Code')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Raum eröffnen' })).toBeVisible()
})

const NAME_TAKEN = 'Dieser Name ist schon vergeben.'
const ALLOWED_LENGTH = 'Der Spitzname muss 2 bis 20 Zeichen lang sein.'

for (const { nickname, reason, message } of [
  { nickname: 'Anna', reason: 'a player in the room has it', message: NAME_TAKEN },
  { nickname: 'anna ', reason: 'a player has it in another spelling', message: NAME_TAKEN },
  { nickname: 'A', reason: 'it is too short', message: ALLOWED_LENGTH },
  { nickname: 'Einundzwanzig Zeichen', reason: 'it is too long', message: ALLOWED_LENGTH },
  { nickname: '   ', reason: 'it consists of spaces only', message: ALLOWED_LENGTH },
]) {
  test(`joining as "${nickname}" is refused because ${reason}`, async ({ browser }) => {
    const { anna, code } = await openRoomAsAnna(browser)
    const visitorPage = await visitor(browser)
    await followInvitation(visitorPage, anna)
    await expect(visitorPage.getByRole('alert')).toHaveCount(0)

    await joinRoom(visitorPage, nickname, 'Blau')

    await expect(visitorPage.getByRole('alert')).toHaveText(message)
    await expect(visitorPage.getByRole('heading', { name: `Raum ${code}` })).toBeVisible()
    await expect(anna.getByTestId('nickname')).toHaveText(['Anna'])
  })
}

test('a change of team and leaving the room show up in the other browser at once, and the nickname is free again', async ({
  browser,
}) => {
  const { anna } = await openRoomAsAnna(browser)
  const ben = await visitor(browser)
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])

  await ben.getByRole('button', { name: 'Zu Rot wechseln' }).click()

  await expect(playersIn(anna, 'Rot')).toHaveText(['Anna', 'Ben'])
  await expect(playersIn(anna, 'Blau')).toHaveCount(0)
  await expect(playersIn(ben, 'Rot')).toHaveText(['Anna', 'Ben'])

  await ben.getByRole('button', { name: 'Raum verlassen' }).click()

  await expect(anna.getByTestId('nickname')).toHaveText(['Anna'])
  await expect(ben.getByRole('button', { name: 'Raum eröffnen' })).toBeVisible()

  const newcomer = await visitor(browser)
  await followInvitation(newcomer, anna)
  await joinRoom(newcomer, 'Ben', 'Blau')

  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
})
