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
} from './lobby'

test.afterEach(closeOpenDevices)

async function addMajorityWins(page: Page) {
  const menu = await openSettings(page, 'Playlist')
  const entries = menu.getByRole('listitem')
  const entriesBefore = await entries.count()
  await menu.getByLabel('Rundentyp').selectOption({ label: 'Mehrheit gewinnt' })
  await menu.getByRole('button', { name: 'Zur Playlist hinzufügen' }).click()
  await expect(entries).toHaveCount(entriesBefore + 1)
  await closeSettings(page)
}

async function answer(page: Page, text: string) {
  await page.getByPlaceholder('Deine Antwort').fill(text)
  await page.getByRole('button', { name: 'Abschicken' }).click()
}

test('three phones without a main screen answer a question of majority wins and see the groups and points of the reveal', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  const carla = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Rot')
  await followInvitation(carla, anna)
  await joinRoom(carla, 'Carla', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Carla'])
  await addMajorityWins(anna)
  await expect(playlistOf(carla).getByRole('listitem')).toHaveText([
    /Mehrheit gewinnt.*5 Fragen · alle Pakete · 30 s · 12 Punkte/,
  ])

  await anna.getByRole('button', { name: 'Abend starten' }).click()

  for (const page of [anna, ben, carla]) {
    await expect(page.getByText('Frage 1 von 5')).toBeVisible()
  }
  await answer(anna, 'Zzzz Eins')
  await expect(anna.getByText('Deine Antwort: Zzzz Eins')).toBeVisible()
  await expect(anna.getByPlaceholder('Deine Antwort')).toBeHidden()
  for (const page of [ben, carla]) {
    await expect(page.getByRole('list', { name: 'Geantwortet' })).toHaveText(['Anna'])
  }
  await answer(ben, 'zzzz eins!')
  await answer(carla, 'Zzzz Zwei')

  for (const page of [anna, ben, carla]) {
    const groups = page.getByRole('list', { name: 'Antwortgruppen' }).locator('> li')
    await expect(groups).toHaveCount(2)
    await expect(groups.first().getByRole('heading')).toHaveText('Zzzz Eins')
    await expect(groups.first()).toContainText('Mehrheit')
    await expect(groups.nth(1).getByRole('heading')).toHaveText('Zzzz Zwei')
    await expect(page.getByText('Punkte dieser Frage: Rot 12 · Blau 0')).toBeVisible()
  }
})
