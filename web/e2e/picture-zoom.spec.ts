import { expect, test, type Page } from '@playwright/test'
import {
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
  startEvening,
} from './lobby'

test.afterEach(closeOpenDevices)

const TELEVISION = { viewport: { width: 1920, height: 1080 } }

async function addPictureZoom(page: Page) {
  const menu = await openSettings(page, 'Playlist')
  const entries = menu.getByRole('listitem')
  const entriesBefore = await entries.count()
  await menu.getByRole('button', { name: 'Bildzoom hinzufügen' }).click()
  await expect(entries).toHaveCount(entriesBefore + 1)
  await closeSettings(page)
}

test('two phones and the main screen play a picture: countdown, zoom, buzz, wrong answers and the resolution with author and licence', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  const screen = await phone(browser, TELEVISION)
  await watchOn(screen, anna)

  const received: string[] = []
  ben.on('websocket', (socket) =>
    socket.on('framereceived', ({ payload }) => received.push(String(payload))),
  )
  await addPictureZoom(anna)
  await expect(playlistOf(ben).getByRole('listitem')).toHaveText([
    /Bildzoom.*5 Bilder · alle Pakete · 25 s/,
  ])
  await startEvening(anna)

  for (const page of [anna, ben]) {
    await expect(page.getByText('Bild 1 von 5')).toBeVisible()
  }
  await expect(screen.getByTestId('zoom-image')).toBeVisible()
  await expect(screen.getByText('Bilder: Wikimedia Commons')).toBeVisible()
  await expect(screen.getByText('Buzzer frei!')).toBeVisible({ timeout: 10_000 })
  await expect(anna.getByText('50 Punkte').or(anna.getByText('48 Punkte'))).toBeVisible()

  await anna.getByRole('button', { name: 'Buzzer' }).click()
  await expect(screen.getByText('Anna antwortet')).toBeVisible()
  await anna.getByPlaceholder('Was ist das?').fill('Ganz bestimmt falsch')
  await anna.getByRole('button', { name: 'Abschicken' }).click()
  await expect(ben.getByText('Anna: „Ganz bestimmt falsch“ – falsch')).toBeVisible()
  await expect(anna.getByRole('button', { name: 'Buzzer' })).toBeHidden()

  await ben.getByRole('button', { name: 'Buzzer' }).click()
  await ben.getByPlaceholder('Was ist das?').fill('Auch falsch')
  await ben.getByRole('button', { name: 'Abschicken' }).click()

  await expect(screen.getByText('Nicht erkannt')).toBeVisible()
  await expect(screen.getByText('Niemand hat das Bild erkannt.')).toBeVisible()
  // On a PC the picture makes room for the solution and the wrong answers.
  await ben.setViewportSize({ width: 1440, height: 900 })
  await expect
    .poll(() => ben.evaluate(() => document.documentElement.scrollHeight - window.innerHeight))
    .toBeLessThanOrEqual(0)
  const licence = ben.getByRole('link', { name: 'Wikimedia Commons' })
  await expect(licence).toHaveAttribute('href', /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/)
  const answer = await ben.getByRole('heading').first().textContent()
  const fileName = (await licence.getAttribute('href'))!.split('File:')[1]
  const beforeResolution = received.slice(
    0,
    received.findIndex((frame) => frame.includes('"solution":{')),
  )
  expect(beforeResolution.join('')).not.toContain(fileName)
  expect(answer).toBeTruthy()
  expect(beforeResolution.join('')).not.toContain(`"${answer}"`)

  const overflow = await screen.evaluate(() => ({
    down: document.documentElement.scrollHeight - document.documentElement.clientHeight,
    across: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  }))
  expect(overflow).toEqual({ down: 0, across: 0 })
})
