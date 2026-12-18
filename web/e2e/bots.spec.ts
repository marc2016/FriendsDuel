import { expect, test } from '@playwright/test'
import {
  closeOpenDevices,
  closeSettings,
  openRoom,
  openSettings,
  phone,
  playersIn,
  playlistOf,
  showSettingsSection,
} from './lobby'

test.afterEach(closeOpenDevices)

test('a player alone brings in a hard bot, which estimates against her in the estimation duel', async ({
  browser,
}) => {
  const anna = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')

  const players = await openSettings(anna, 'Spieler')
  const addBot = players.getByRole('region', { name: 'Bot dazuholen' })
  await addBot.getByRole('button', { name: 'Schwer' }).click()
  await expect(addBot.getByRole('button', { name: 'Auto' })).toHaveAttribute('aria-pressed', 'true')
  await expect(addBot.getByRole('list', { name: 'Spiele für Bots' })).toContainText('Schätzduell')
  await addBot.getByRole('button', { name: 'Bot hinzufügen' }).click()
  await expect(players.getByText('Bot · Schwer')).toBeVisible()
  await expect(players.getByRole('button', { name: 'Byte zum Raum-Admin machen' })).toHaveCount(0)

  const playlist = await showSettingsSection(anna, 'Playlist')
  await playlist.getByLabel('Rundentyp').selectOption({ label: 'Schätzduell' })
  await playlist.getByRole('button', { name: 'Zur Playlist hinzufügen' }).click()
  await expect(playlist.getByRole('listitem')).toHaveCount(1)
  await closeSettings(anna)

  await expect(playersIn(anna, 'Blau')).toHaveText(['Byte'])
  await expect(
    anna.getByRole('region', { name: 'Team Blau' }).getByRole('img', { name: 'Byte' }),
  ).toBeVisible()
  await expect(playlistOf(anna).getByText('Bots setzen aus')).toHaveCount(0)

  await anna.getByRole('button', { name: 'Abend starten' }).click()
  await expect(anna.getByText(/^Frage 1 von 5/)).toBeVisible()
  await anna.getByPlaceholder('Deine Schätzung').pressSequentially('1000')
  await anna.getByRole('button', { name: 'Abschicken' }).click()

  const estimates = anna
    .getByRole('list', { name: 'Schätzungen', exact: true })
    .getByRole('listitem')
  await expect(estimates).toHaveCount(2, { timeout: 30_000 })
  await expect(estimates.filter({ hasText: 'Byte' })).toHaveCount(1)
})
