import { expect, test } from '@playwright/test'
import { expectNoHorizontalScrolling, expectTextContrastOfAtLeast4_5, settled } from './helpers'
import {
  closeOpenDevices,
  closeSettings,
  followInvitation,
  joinRoom,
  openRoom,
  openSettings,
  phone,
  playlistOf,
  watchOn,
} from './lobby'

test.afterEach(closeOpenDevices)

test('with an empty playlist the players vote for the games of the evening', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  const tv = await phone(browser, { viewport: { width: 1920, height: 1080 } })
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await watchOn(tv, anna)

  const menu = await openSettings(anna, 'Playlist')
  await menu.getByRole('radio', { name: 'Die Spieler stimmen ab' }).click()
  await menu.getByRole('radio', { name: 'Stimmen verteilen' }).click()
  await menu.getByLabel('Zahl der Spiele').fill('1')
  await closeSettings(anna)
  await expect(playlistOf(ben)).toContainText('Ihr stimmt über die Spiele ab')
  await expect(playlistOf(ben)).toContainText('Stimmen verteilen · 1 Spiel')

  await anna.getByRole('button', { name: 'Abstimmung starten' }).click()
  const vote = (name: string) =>
    ben.getByRole('button', { name: `Stimme für ${name}`, exact: true })
  await vote('Testrunde').click()
  await vote('Testrunde').click()
  await vote('Stapelturm').click()
  await expect(ben.getByRole('status')).toHaveText('Alles vergeben.')
  await expect(tv.getByRole('listitem', { name: 'Testrunde' })).toContainText('2')

  for (const page of [ben, tv]) {
    await settled(page)
    await expectNoHorizontalScrolling(page)
    await expectTextContrastOfAtLeast4_5(page)
  }

  await ben.getByRole('button', { name: 'Fertig' }).click()
  await expect(tv.getByText('1 von 2 fertig')).toBeVisible()
  await anna.getByRole('button', { name: 'Enthalten' }).click()

  await expect(tv.getByRole('heading', { name: 'Das spielen wir' })).toBeVisible()
  await expect(tv.getByRole('list', { name: 'Gewählte Spiele' })).toContainText('2 Stimmen')
  // Depending on the server the evening begins by itself or waits for the room admin.
  await anna.getByRole('button', { name: 'Abend beginnen' }).click()
  await expect(anna.getByRole('heading', { name: 'Testrunde' })).toBeVisible()
})
