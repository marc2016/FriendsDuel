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
const COMPUTER = { viewport: { width: 1280, height: 720 } }

test('the players vote for topics, one chooses, both answer, and the television shows the result', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const carla = await phone(browser, COMPUTER)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(carla, anna)
  await joinRoom(carla, 'Carla', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Carla'])
  const screen = await phone(browser, TELEVISION)
  await watchOn(screen, anna)
  const menu = await openSettings(anna, 'Playlist')
  await menu.getByRole('button', { name: 'Quiztorte hinzufügen' }).click()
  await closeSettings(anna)
  await startEvening(anna)

  for (const topic of ['Star Trek', 'Star Wars', 'Stargate']) {
    await anna.getByRole('button', { name: topic }).click()
  }
  await expect(anna.getByRole('button', { name: 'Musik' })).toBeDisabled()
  await carla.getByRole('button', { name: 'Stargate' }).click()
  await expect(
    screen.getByRole('list', { name: 'Themen zur Wahl' }).getByLabel('2 Stimmen'),
  ).toBeVisible()
  await anna.getByRole('button', { name: 'Fertig' }).click()
  await carla.getByRole('button', { name: 'Fertig' }).click()

  await expect(screen.getByText(/^Frage 1 von 12/)).toBeVisible()
  const topics = screen.getByRole('list', { name: 'Themen', exact: true }).getByRole('listitem')
  await expect(topics).toHaveCount(6)
  await expect(topics.filter({ hasText: 'Stargate' })).toBeVisible()

  const chooser = await whoMayChoose(anna, carla)
  await chooser.getByRole('button', { name: 'Stargate' }).click()
  await expect(screen.getByText(/Stargate · (Rot|Blau) spielt um das Stück/)).toBeVisible()
  await expect(screen.getByRole('status')).toHaveCount(0)
  await expectNoHorizontalScrolling(anna)
  await expectNoHorizontalScrolling(carla)

  for (const player of [anna, carla]) {
    await player.getByRole('list', { name: 'Antworten' }).getByRole('button').first().click()
  }
  // Both took the same answer: the team at turn gets the piece, or nobody was right.
  const result = /holt das Stück „Stargate“!|Kein Team lag richtig\./
  await expect(screen.getByText(result)).toBeVisible()
  await expect(anna.getByText(result)).toBeVisible()
  expect(await textsCutShort(screen.getByTestId('quiz-cake'))).toEqual([])
  await expect(screen.getByText(/^Frage 2 von 12/)).toBeVisible({ timeout: 15_000 })
})

async function whoMayChoose(one: Page, other: Page) {
  const topic = (page: Page) => page.getByRole('button', { name: 'Stargate' })
  await expect.poll(async () => (await topic(one).count()) + (await topic(other).count())).toBe(1)
  return (await topic(one).count()) === 1 ? one : other
}
