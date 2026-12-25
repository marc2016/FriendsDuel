import { expect, test, type Page } from '@playwright/test'
import {
  closeOpenDevices,
  closeSettings,
  device,
  entrySettingsOf,
  followInvitation,
  joinRoom,
  openRoom,
  openSettings,
  phone,
  playersIn,
  scoreboardOf,
  startEvening,
  watchOn,
} from './lobby'
import type { Sock, SockHuntView } from '../src/generated/messages'
import { fliesAt, placeOf, wholeYard } from '../src/rounds/sockHunt/game/yard'

test.afterEach(closeOpenDevices)

const TELEVISION = { viewport: { width: 1920, height: 1080 } }
const LAPTOP = { viewport: { width: 1366, height: 768 } }
const SHOTS = process.env.SOCK_HUNT_SHOTS

async function shot(page: Page, name: string) {
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` })
}

function fieldOf(page: Page) {
  return page.getByRole('img', { name: 'Der Hinterhof mit den fliegenden Socken' })
}

type Hunt = { socks: Sock[]; signalAt: number }

/** What the server tells this page about the flights, read along from its connection. */
function flightsToldTo(page: Page) {
  const told: { hunt?: Hunt } = {}
  page.on('websocket', (socket) =>
    socket.on('framereceived', ({ payload }) => {
      const round = JSON.parse(String(payload)).match?.round
      const content = round?.content as SockHuntView | undefined
      if (content?.phase === 'playing' && content.socks && round.signalAt) {
        told.hunt = { socks: content.socks, signalAt: round.signalAt }
      }
    }),
  )
  return told
}

test('one hunts with the mouse and one on the phone while the TV shows all', async ({
  browser,
}) => {
  test.setTimeout(150_000)
  const anna = await (await device(browser, LAPTOP)).newPage()
  const told = flightsToldTo(anna)
  const ben = await phone(browser)
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await watchOn(screen, anna)
  const menu = await openSettings(anna, 'Playlist')
  await menu.getByRole('button', { name: 'Sockenjagd hinzufügen' }).click()
  await expect(menu.getByRole('listitem')).toHaveCount(1)
  const round = await entrySettingsOf(anna, 0)
  await round.getByLabel('Zeit (Sekunden)').fill('30')
  await closeSettings(anna)
  await startEvening(anna)

  await expect(anna.getByText('Das ist dein Fadenkreuz!')).toBeVisible({ timeout: 20_000 })
  await expect(screen.getByText('Sucht euer Fadenkreuz!')).toBeVisible()
  await expect(screen.locator('canvas').first()).toBeVisible()
  await shot(ben, 'phone-ready')
  await expect(anna.getByText('0 Punkte', { exact: true })).toBeVisible({ timeout: 15_000 })

  // Anna throws at where a sock is, so she hits; how fast the browser runs decides how often.
  const box = (await fieldOf(anna).boundingBox())!
  const { left, top, scale } = wholeYard(box)
  await expect(async () => {
    const { socks, signalAt } = told.hunt!
    const time = Date.now() - signalAt + 30
    const sock = socks.find(
      (each) => fliesAt(each, time - 700) && fliesAt(each, time + 700) && each.distance !== 'FAR',
    )!
    const place = placeOf(sock, time)
    await anna.mouse.click(box.x + (place.x - left) * scale, box.y + (place.y - top) * scale)
    await expect(anna.getByText(/^[1-9]\d* Punkte?$/)).toBeVisible({ timeout: 2_000 })
  }).toPass({ timeout: 20_000 })

  // Ben aims with the stick, throws with the button and with a tap.
  const pegs = (left: number) => ben.getByRole('img', { name: `Klammern: ${left}` })
  await expect(pegs(5)).toBeVisible()
  const stick = (await ben.getByTestId('stick').boundingBox())!
  const middle = { x: stick.x + stick.width / 2, y: stick.y + stick.height / 2 }
  await ben.mouse.move(middle.x, middle.y)
  await ben.mouse.down()
  await ben.mouse.move(middle.x - 30, middle.y - 20)
  await ben.waitForTimeout(400)
  await ben.mouse.up()
  await ben.getByRole('button', { name: 'Werfen!' }).click()
  await expect(pegs(4)).toBeVisible()
  await shot(ben, 'phone-playing')
  await shot(anna, 'desktop-playing')
  await shot(screen, 'tv-playing')
  await fieldOf(ben).click({ position: { x: 60, y: 60 } })
  await expect(pegs(3)).toBeVisible()
  await ben.getByRole('button', { name: 'Nachladen' }).click()
  await expect(pegs(5)).toBeVisible()

  await expect(screen.getByRole('region', { name: 'Ergebnis' })).toContainText('Anna', {
    timeout: 40_000,
  })
  await shot(screen, 'tv-result')
  await shot(ben, 'phone-result')
  await expect(scoreboardOf(anna)).toContainText(/[1-9]/, { timeout: 30_000 })
})
