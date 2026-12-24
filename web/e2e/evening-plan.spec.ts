import { expect, test, type Page } from '@playwright/test'
import {
  addTestRound,
  closeOpenDevices,
  closeSettings,
  followInvitation,
  joinRoom,
  openRoom,
  openSettings,
  phone,
  playersIn,
  playlistOf,
  watchOn,
} from './lobby'

test.afterEach(closeOpenDevices)

const DESKTOP = { viewport: { width: 1440, height: 900 } }

test('on a large screen the room admin drags games from the library into the evening and reorders it', async ({
  browser,
}) => {
  const anna = await phone(browser, DESKTOP)
  await openRoom(anna, 'Anna', 'Rot')
  const menu = await openSettings(anna, 'Playlist')
  const lineUp = menu.getByTestId('evening-line-up')
  const library = menu.getByRole('group', { name: 'Spiele' })

  await library.getByRole('article', { name: 'Testrunde' }).dragTo(lineUp)
  await expect(lineUp.getByRole('listitem')).toHaveText([/1\. Testrunde/])

  await library.getByRole('article', { name: 'Umfragebrett' }).dragTo(lineUp)
  await expect(lineUp.getByRole('listitem')).toHaveText([/1\. Testrunde/, /2\. Umfragebrett/])

  await library
    .getByRole('article', { name: 'Stadt, Land, Fluss' })
    .dragTo(lineUp.getByRole('listitem').first(), { targetPosition: { x: 40, y: 4 } })
  await expect(lineUp.getByRole('listitem')).toHaveText([
    /1\. Stadt, Land, Fluss/,
    /2\. Testrunde/,
    /3\. Umfragebrett/,
  ])

  const last = lineUp.getByRole('listitem').last()
  const box = await last.boundingBox()
  await last.dragTo(lineUp.getByRole('listitem').first(), {
    sourcePosition: { x: 8, y: Math.min(8, box!.height / 2) },
    targetPosition: { x: 40, y: 4 },
  })
  await expect(lineUp.getByRole('listitem')).toHaveText([
    /1\. Umfragebrett/,
    /2\. Stadt, Land, Fluss/,
    /3\. Testrunde/,
  ])
  await screenshotWhenAsked(anna, 'desktop-evening-editor')
  await closeSettings(anna)
  await expect(playlistOf(anna).getByRole('listitem')).toHaveText([
    /Umfragebrett/,
    /Stadt, Land, Fluss/,
    /Testrunde/,
  ])
})

function playlistsReceivedBy(page: Page) {
  const playlists: { roundType: string | null; hidden: boolean }[][] = []
  page.on('websocket', (connection) =>
    connection.on('framereceived', (frame) => {
      const message = JSON.parse(String(frame.payload))
      if (message.type === 'roomView' && message.phase === 'LOBBY') {
        playlists.push(message.playlist)
      }
    }),
  )
  return playlists
}

test('a surprise evening with the wheel keeps the games hidden from the others, spins the wheel on every device and reveals the game', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  const television = await phone(browser, {
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
  })
  const receivedByBen = playlistsReceivedBy(ben)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await watchOn(television, anna)

  const menu = await openSettings(anna, 'Playlist')
  await menu.getByRole('radio', { name: /Glücksrad/ }).click()
  await expect(menu.getByRole('radio', { name: /Glücksrad/ })).toBeChecked()
  await menu.getByRole('radio', { name: /Überraschung/ }).click()
  await expect(menu.getByRole('radio', { name: /Überraschung/ })).toBeChecked()
  await closeSettings(anna)
  await addTestRound(anna, 10)
  await addTestRound(anna, 20)
  await addTestRound(anna, 30)

  await expect(playlistOf(ben).getByRole('listitem')).toHaveText([
    /1\. Verdecktes Spiel/,
    /2\. Verdecktes Spiel/,
    /3\. Verdecktes Spiel/,
  ])
  await expect(playlistOf(ben)).toContainText('So läuft der Abend: Glücksrad')
  await playlistOf(ben).scrollIntoViewIfNeeded()
  await screenshotWhenAsked(ben, 'phone-lobby-surprise')
  await expect(playlistOf(anna).getByRole('listitem').first()).toContainText('Testrunde')
  await expect(playlistOf(anna)).toContainText('Die anderen sehen nur verdeckte Karten')
  expect(receivedByBen.at(-1)).toHaveLength(3)
  for (const playlist of receivedByBen) {
    for (const entry of playlist) {
      expect(entry).toMatchObject({ roundType: null, hidden: true })
    }
  }

  await anna.getByRole('button', { name: 'Abend starten' }).click()
  for (const page of [anna, ben, television]) {
    await expect(page.getByTestId('evening-lead')).toHaveAttribute('data-part', 'spin')
    await expect(page.getByTestId('evening-lead').getByTestId('wheel')).toBeVisible()
  }
  await screenshotWhenAsked(television, 'tv-wheel-spinning')
  await screenshotWhenAsked(ben, 'phone-wheel-spinning')
  for (const page of [anna, ben, television]) {
    await expect(page.getByTestId('evening-lead')).toHaveAttribute('data-part', 'reveal', {
      timeout: 8_000,
    })
    await expect(page.getByRole('region', { name: 'Nächstes Spiel' })).toContainText(
      'Wer zuerst buzzert',
    )
  }
  await screenshotWhenAsked(television, 'tv-next-game')
  await screenshotWhenAsked(ben, 'phone-next-game')
  await anna.getByRole('button', { name: 'Nächste Runde starten' }).click({ timeout: 8_000 })
  await expect(ben.getByRole('button', { name: 'Buzzer' })).toBeVisible()
  await expect(ben.getByTestId('evening-lead')).toHaveCount(0)
})

// Pictures for the pull request: SCREENSHOTS=<folder> npx playwright test evening-plan
async function screenshotWhenAsked(page: Page, name: string) {
  const folder = process.env.SCREENSHOTS
  if (folder) {
    await page.screenshot({ path: `${folder}/${name}.png` })
  }
}
