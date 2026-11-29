import {
  expect,
  test,
  type Browser,
  type BrowserContext,
  type Page,
  type WebSocketRoute,
} from '@playwright/test'
import { followInvitation, joinRoom, openRoom, playersIn, roomCode } from './lobby'

const openDevices: BrowserContext[] = []

test.afterEach(async () => {
  for (const device of openDevices.splice(0)) {
    await device.close()
  }
})

async function device(browser: Browser) {
  const context = await browser.newContext()
  openDevices.push(context)
  return context
}

async function connectionSwitchOf(page: Page) {
  let online = true
  const established: WebSocketRoute[] = []
  await page.routeWebSocket(/\/ws$/, (toPage) => {
    if (!online) {
      void toPage.close()
      return
    }
    established.push(toPage, toPage.connectToServer())
  })
  return {
    async cut() {
      online = false
      for (const side of established.splice(0)) {
        await side.close()
      }
    },
    restore() {
      online = true
    },
  }
}

function seatOf(page: Page, nickname: string) {
  return page.getByRole('listitem').filter({ hasText: nickname })
}

test('a player who loses the connection stays in the team as absent and is back on the same seat after the interruption and after reloading the page', async ({
  browser,
}) => {
  const anna = await (await device(browser)).newPage()
  const ben = await (await device(browser)).newPage()
  const connectionOfBen = await connectionSwitchOf(ben)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await expect(seatOf(anna, 'Ben')).not.toContainText('Abwesend')

  await connectionOfBen.cut()

  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await expect(seatOf(anna, 'Ben')).toContainText('Abwesend')

  await anna.getByRole('button', { name: 'Zu Blau wechseln' }).click()
  connectionOfBen.restore()

  await expect(seatOf(anna, 'Ben')).not.toContainText('Abwesend')
  await expect(playersIn(ben, 'Blau')).toHaveText(['Anna', 'Ben'])
  await expect(seatOf(ben, 'Ben')).toContainText('Du')

  await ben.reload()

  await expect(playersIn(ben, 'Blau')).toHaveText(['Anna', 'Ben'])
  await expect(seatOf(ben, 'Ben')).toContainText('Du')
  await expect(ben.getByLabel('Spitzname')).toHaveCount(0)
  await expect(seatOf(anna, 'Ben')).not.toContainText('Abwesend')
})

test('the secret of a browser reaches no other device, and another browser cannot take the seat under the nickname', async ({
  browser,
}) => {
  const anna = await (await device(browser)).newPage()
  const receivedByAnna: string[] = []
  anna.on('websocket', (connection) =>
    connection.on('framereceived', (frame) => receivedByAnna.push(String(frame.payload))),
  )
  const deviceOfBen = await device(browser)
  const ben = await deviceOfBen.newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  const [{ localStorage: rememberedByBen }] = (await deviceOfBen.storageState()).origins
  expect(rememberedByBen).toHaveLength(1)
  const secretOfBen = rememberedByBen[0].value

  await ben.close()
  await expect(seatOf(anna, 'Ben')).toContainText('Abwesend')
  const otherBrowser = await (await device(browser)).newPage()
  await followInvitation(otherBrowser, anna)
  await joinRoom(otherBrowser, 'Ben', 'Rot')

  await expect(otherBrowser.getByRole('alert')).toHaveText('Dieser Name ist schon vergeben.')
  await expect(roomCode(otherBrowser)).toHaveCount(0)
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await expect(playersIn(anna, 'Rot')).toHaveText(['Anna'])
  expect(receivedByAnna.join('\n')).toContain('"nickname":"Ben"')
  expect(receivedByAnna.join('\n')).not.toContain(secretOfBen)
})
