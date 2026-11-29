import { expect, test } from '@playwright/test'
import { invitationLink, openRoom, roomCode } from './lobby'

test('visitor opens a room and sees the lobby with the own name in the chosen team', async ({
  page,
}) => {
  await openRoom(page, 'Marc', 'Blau')

  await expect(roomCode(page)).toHaveText(/^[A-HJ-NP-Z2-9]{5}$/)
  const ownSeat = page.getByRole('region', { name: 'Team Blau' }).getByRole('listitem')
  await expect(ownSeat).toContainText('Marc')
  await expect(ownSeat).toContainText('Du')
  await expect(ownSeat).toContainText('Raum-Admin')
  await expect(page.getByRole('region', { name: 'Team Rot' }).getByRole('listitem')).toHaveCount(0)
})

test('no room is opened when the nickname is too short, too long or empty', async ({ page }) => {
  for (const nickname of ['M', 'Einundzwanzig Zeichen', '']) {
    await openRoom(page, nickname, 'Rot')

    await expect(page.getByRole('alert')).toHaveText(
      'Der Spitzname muss 2 bis 20 Zeichen lang sein.',
    )
    await expect(roomCode(page)).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Raum eröffnen' })).toBeVisible()
  }
})

test('two rooms opened one after the other have different codes and only their own players', async ({
  browser,
  baseURL,
}) => {
  const firstBrowser = await browser.newContext()
  const secondBrowser = await browser.newContext()
  try {
    const first = await firstBrowser.newPage()
    const second = await secondBrowser.newPage()

    await openRoom(first, 'Anna', 'Rot')
    await expect(roomCode(first)).toBeVisible()
    await openRoom(second, 'Ben', 'Rot')
    await expect(roomCode(second)).toBeVisible()

    const firstCode = await roomCode(first).textContent()
    expect(firstCode).not.toBe(await roomCode(second).textContent())
    await expect(first.getByTestId('nickname')).toHaveText(['Anna'])
    await expect(second.getByTestId('nickname')).toHaveText(['Ben'])
    await expect(invitationLink(first)).toHaveText(`${baseURL}/r/${firstCode}`)
  } finally {
    await firstBrowser.close()
    await secondBrowser.close()
  }
})
