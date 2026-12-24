import { expect, test } from '@playwright/test'
import { ACCEPTED_AI_KEY } from './fakeTmdb'
import {
  closeOpenDevices,
  followInvitation,
  joinRoom,
  openRoom,
  openSettings,
  phone,
  playersIn,
} from './lobby'

test.afterEach(closeOpenDevices)

test('the room admin saves a key that the provider accepts and brings in a thinking bot', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  const received: string[] = []
  for (const page of [anna, ben]) {
    page.on('websocket', (socket) =>
      socket.on('framereceived', (frame) => received.push(String(frame.payload))),
    )
  }
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])

  const settings = await openSettings(anna, 'Spieler')
  await expect(settings.getByRole('button', { name: 'KI Quiz-Ass' })).toHaveCount(0)
  const claude = settings.getByRole('listitem', { name: 'Anthropic (Claude)' })
  await claude.getByRole('button', { name: /eintragen/ }).click()
  await claude.getByLabel('API-Schlüssel').fill('wrong')
  await claude.getByRole('button', { name: 'Prüfen und speichern' }).click()
  await expect(
    settings.getByText('Anthropic (Claude) hat diesen Schlüssel nicht angenommen.'),
  ).toBeVisible()

  await claude.getByLabel('API-Schlüssel').fill(ACCEPTED_AI_KEY)
  await claude.getByRole('button', { name: 'Prüfen und speichern' }).click()
  await expect(settings.getByText('KI-Bots denken mit Anthropic (Claude).')).toBeVisible()
  await settings.getByRole('button', { name: 'KI Quiz-Ass' }).click()
  await settings.getByRole('button', { name: 'Bot hinzufügen' }).click()
  await expect(settings.getByText('Bot · KI · Quiz-Ass')).toBeVisible()

  expect(received.join('')).not.toContain(ACCEPTED_AI_KEY)
})
