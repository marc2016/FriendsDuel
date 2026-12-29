import { expect, test, type Page } from '@playwright/test'
import { expectNoHorizontalScrolling, textsCutShort } from './helpers'
import {
  closeOpenDevices,
  closeSettings,
  followInvitation,
  joinRoom,
  openRoom,
  openSettings,
  phone,
  playersIn,
  startEvening,
  watchOn,
} from './lobby'

test.afterEach(closeOpenDevices)

const TELEVISION = { viewport: { width: 1920, height: 1080 } }
// The year and the sentence about a card stay for nine seconds.
const REVEAL_AND_MORE = 15_000
const COMPUTER = { viewport: { width: 1280, height: 720 } }

test('a phone and a computer place cards on the timeline, and the television shows the year only afterwards', async ({
  browser,
}) => {
  // Several devices play, so a slow runner needs more than the usual 30 seconds.
  test.setTimeout(60_000)
  const anna = await phone(browser)
  const carla = await phone(browser, COMPUTER)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(carla, anna)
  await joinRoom(carla, 'Carla', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Carla'])
  const screen = await phone(browser, TELEVISION)
  await watchOn(screen, anna)
  const menu = await openSettings(anna, 'Playlist')
  await menu.getByRole('button', { name: 'Zeitstrahl hinzufügen' }).click()
  await closeSettings(anna)
  await startEvening(anna)

  for (const card of [1, 2]) {
    await expect(screen.getByText(`Karte ${card} von 12`)).toBeVisible({ timeout: REVEAL_AND_MORE })
    await expect(screen.getByText('Jahr: ????')).toBeVisible()
    await expect(screen.getByTestId('line-card')).toHaveCount(card)
    const atTurn = await whoMayPlace(anna, carla)
    const waiting = atTurn === anna ? carla : anna
    await expect(waiting.getByRole('button', { name: 'Einloggen' })).toHaveCount(0)

    await atTurn.getByRole('button', { name: /^vor .* einordnen$/ }).click()
    await expect(screen.getByText(/^(Anna|Carla): vor /)).toBeVisible()
    await atTurn.getByRole('button', { name: 'Einloggen' }).click()

    // Right, or wrong and the other team steals the second card; then the year is out.
    const steal = waiting.getByRole('button', { name: 'Einloggen' })
    const source = screen.getByText(/^Quelle: Wikipedia: /)
    await expect
      .poll(async () => (await steal.isVisible()) || (await source.isVisible()))
      .toBe(true)
    if (await steal.isVisible()) {
      await waiting
        .getByRole('button', { name: /einordnen$/ })
        .first()
        .click()
      await steal.click()
    }
    await expect(source).toBeVisible()
    await expect(screen.getByText('Jahr: ????')).toHaveCount(0)
    await expect(screen.getByTestId('line-card')).toHaveCount(card + 1)
    expect(await textsCutShort(screen.getByTestId('timeline'))).toEqual([])
    await expectNoHorizontalScrolling(anna)
    await expectNoHorizontalScrolling(carla)
  }
})

async function whoMayPlace(one: Page, other: Page) {
  const lockIn = (page: Page) => page.getByRole('button', { name: 'Einloggen' })
  await expect.poll(async () => (await lockIn(one).count()) + (await lockIn(other).count())).toBe(1)
  return (await lockIn(one).count()) === 1 ? one : other
}
