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
  playersIn,
  scoreboardOf,
  showSettingsSection,
  watchOn,
} from './lobby'

test.afterEach(closeOpenDevices)
// The result stands 10 seconds before the points of the round arrive.
test.setTimeout(60_000)

const TELEVISION = { viewport: { width: 1920, height: 1080 } }
const PHONE = { viewport: { width: 390, height: 844 } }
const SHOTS = process.env.BLIND_STOPWATCH_SHOTS
/** Each way between Ben's phone and the server, so that his stop arrives late. */
const SLOW_WAY_MILLIS = 400

async function shot(page: Page, name: string) {
  if (SHOTS) {
    await page.screenshot({ path: `${SHOTS}/${name}.png` })
  }
}

async function slowConnection(page: Page) {
  await page.routeWebSocket(/\/ws$/, (ws) => {
    const server = ws.connectToServer()
    ws.onMessage((message) => setTimeout(() => server.send(message), SLOW_WAY_MILLIS))
    server.onMessage((message) => setTimeout(() => ws.send(message), SLOW_WAY_MILLIS))
  })
}

function stopButton(page: Page) {
  return page.getByRole('button', { name: /^Stoppknopf/ })
}

test('two phones stop the blind clock, the slow connection keeps its measured time, and the closest wins', async ({
  browser,
}) => {
  const anna = await (await device(browser, PHONE)).newPage()
  const ben = await (await device(browser, PHONE)).newPage()
  await slowConnection(ben)
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await watchOn(screen, anna)

  const menu = await openSettings(anna, 'Playlist')
  await menu.getByRole('button', { name: 'Blind-Stoppuhr hinzufügen' }).click()
  const round = await entrySettingsOf(anna, 0)
  await round.getByLabel('Durchgänge').fill('1')
  await expect(
    (await showSettingsSection(anna, 'Playlist')).getByRole('listitem').first(),
  ).toContainText('1 Durchgang · Ziel 10 s · 15 Punkte')
  await closeSettings(anna)
  // Some clock syncs over the slow way have come back by now.
  await ben.waitForTimeout(2_000)

  await anna.getByRole('button', { name: 'Abend starten' }).click()

  const roundView = screen.getByTestId('round-view')
  await expect(roundView.getByText('Ziel 10,00 s')).toBeVisible({ timeout: 15_000 })
  await expect(roundView.getByText(/Drücke STOPP genau bei 10,00 Sekunden/)).toBeVisible()
  await expect(stopButton(anna)).toHaveAccessibleName('Stoppknopf: STOPP', { timeout: 10_000 })
  await shot(screen, 'tv-blind-stopwatch')
  for (const page of [anna, ben]) {
    await expect(page.getByLabel('Uhr')).toHaveText('??,??', { timeout: 5_000 })
    await expect(page.getByText('Die Uhr ist jetzt blind – zähl leise mit …')).toBeVisible()
  }
  await expect(screen.getByRole('button', { name: /^Stoppknopf/ })).toHaveCount(0)
  await shot(anna, 'phone-blind-stopwatch')

  await ben.waitForTimeout(3_500)
  await stopButton(ben).dispatchEvent('pointerdown')
  await expect(stopButton(ben)).toHaveAccessibleName('Stoppknopf: Gestoppt – warte auf die anderen')
  await anna.waitForTimeout(1_500)
  await stopButton(anna).dispatchEvent('pointerdown')

  const rows = roundView.getByRole('list', { name: 'Rangliste' }).getByRole('listitem')
  await expect(rows).toHaveCount(2)
  await expect(rows.first()).toContainText(/\d+,\d\d s/)
  await expect(roundView.getByText(/^Bester: .* · Team (Rot|Blau) \+15$/)).toBeVisible()
  await screen.waitForTimeout(1_500)
  await shot(screen, 'tv-blind-stopwatch-result')
  const annaRow = anna
    .getByRole('list', { name: 'Rangliste' })
    .getByRole('listitem')
    .filter({ hasText: 'Anna' })
  const benRow = anna
    .getByRole('list', { name: 'Rangliste' })
    .getByRole('listitem')
    .filter({ hasText: 'Ben' })
  const seconds = async (row: typeof annaRow) =>
    Number((await row.textContent())!.match(/(\d+,\d\d) s/)![1].replace(',', '.'))
  // Ben stopped about 1.5 s before Anna on his own clock, although his stop travelled longer.
  expect((await seconds(annaRow)) - (await seconds(benRow))).toBeGreaterThan(1.2)
  await expect(scoreboardOf(anna).getByText('15', { exact: true })).toBeVisible({
    timeout: 20_000,
  })
})
