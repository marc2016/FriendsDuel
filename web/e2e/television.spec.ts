import { expect, test } from '@playwright/test'
import {
  closeOpenDevices,
  closeSettings,
  device,
  followInvitation,
  invitationLink,
  joinRoom,
  openRoom,
  openSettings,
  phone,
  playersIn,
  startEvening,
} from './lobby'

test.afterEach(closeOpenDevices)

test('a phone leaves the question to the television while one is watching, unless its player wants it there too', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await (await device(browser, { viewport: { width: 1366, height: 768 } })).newPage()
  const television = await (
    await device(browser, { viewport: { width: 1920, height: 1080 } })
  ).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  const menu = await openSettings(anna, 'Playlist')
  await menu.getByRole('button', { name: 'Mehrheit gewinnt hinzufügen' }).click()
  await expect(menu.getByRole('listitem')).toHaveCount(1)
  await closeSettings(anna)
  // The page of the running round no longer shows the link.
  const invitation = (await invitationLink(anna).textContent())!
  await startEvening(anna)

  const question = anna.getByRole('region', { name: 'Runde' }).getByRole('heading')
  await expect(question).toBeVisible()
  await expect(anna.getByText('Schau auf den Fernseher!')).toHaveCount(0)

  await television.goto(invitation)
  await television.getByRole('button', { name: 'Zuschauen' }).click()
  await expect(anna.getByText('Schau auf den Fernseher!')).toBeVisible()
  await expect(question).toHaveCount(0)
  await expect(anna.getByRole('textbox')).toBeInViewport({ ratio: 1 })
  await expect(ben.getByRole('region', { name: 'Runde' }).getByRole('heading')).toBeVisible()

  await anna.getByRole('button', { name: 'Auch hier zeigen' }).click()
  await expect(question).toBeVisible()
  await anna.getByRole('button', { name: 'Nur am Fernseher zeigen' }).click()
  await expect(question).toHaveCount(0)

  await television.close()
  await expect(question).toBeVisible()
  await expect(anna.getByRole('button', { name: 'Auch hier zeigen' })).toHaveCount(0)
})
