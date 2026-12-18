import { expect, test, type Page } from '@playwright/test'
import {
  closeOpenDevices,
  closeSettings,
  device,
  followInvitation,
  joinRoom,
  openRoom,
  openSettings,
  phone,
  playersIn,
  playlistOf,
} from './lobby'

test.afterEach(closeOpenDevices)

async function addWordRound(page: Page) {
  const menu = await openSettings(page, 'Playlist')
  const entries = menu.getByRole('listitem')
  const entriesBefore = await entries.count()
  await menu.getByLabel('Rundentyp').selectOption({ label: 'Stadt, Land, Fluss' })
  await menu.getByRole('button', { name: 'Zur Playlist hinzufügen' }).click()
  await expect(entries).toHaveCount(entriesBefore + 1)
  await closeSettings(page)
}

async function phoneWithReceivedData(browser: Parameters<typeof phone>[0]) {
  const page = await (await device(browser)).newPage()
  const received: string[] = []
  page.on('websocket', (connection) =>
    connection.on('framereceived', (frame) => received.push(String(frame.payload))),
  )
  return { page, received }
}

async function write(page: Page, category: string, word: string) {
  const field = page.getByRole('textbox', { name: category })
  await field.fill(word)
  await field.press('Enter')
  await expect(field).toHaveAccessibleDescription('✓ Gespeichert')
}

function cellsOf(page: Page, category: string) {
  return page.getByRole('list', { name: category }).getByRole('listitem')
}

test('three phones without a main screen write a turn of Stadt, Land, Fluss, stop it, challenge and vote on a field and see the points, and no phone receives a foreign answer or a word list before the reveal', async ({
  browser,
}) => {
  test.setTimeout(90_000)
  const anna = await phone(browser)
  const ben = await phoneWithReceivedData(browser)
  const carla = await phoneWithReceivedData(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben.page, anna)
  await joinRoom(ben.page, 'Ben', 'Rot')
  await followInvitation(carla.page, anna)
  await joinRoom(carla.page, 'Carla', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Carla'])
  await addWordRound(anna)
  await expect(playlistOf(carla.page).getByRole('listitem')).toHaveText([
    /Stadt, Land, Fluss.*3 × 5 Kategorien · alle Pakete · 90 s · Prüfen 40 s/,
  ])

  await anna.getByRole('button', { name: 'Abend starten' }).click()

  for (const page of [anna, ben.page, carla.page]) {
    await expect(page.getByText('Durchgang 1 von 3')).toBeVisible()
    await expect(page.getByRole('textbox')).toHaveCount(5)
    await expect(page.getByRole('button', { name: 'Buzzer' })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Abschicken' })).toHaveCount(0)
  }
  const letter = (await anna.getByTestId('word-round-letter').textContent())!
  const categories = await anna
    .getByRole('textbox')
    .evaluateAll((fields) =>
      fields.map((field) => (field as HTMLInputElement).labels![0].textContent!),
    )
  const annasWords = categories.map((_, index) => `${letter}qanna${index}`)
  for (const [index, category] of categories.entries()) {
    await write(anna, category, annasWords[index])
  }
  for (const [index, category] of categories.entries()) {
    await write(ben.page, category, `${letter}qben${index}`)
  }
  await write(carla.page, categories[0], `${letter}qcarla`)
  for (const page of [ben.page, carla.page]) {
    await expect(page.getByRole('list', { name: 'Fortschritt' })).toContainText('Anna 5/5')
  }
  await expect(carla.page.getByRole('button', { name: 'Stopp' })).toBeDisabled()

  await anna.getByRole('button', { name: 'Stopp' }).click()

  for (const page of [anna, ben.page, carla.page]) {
    await expect(page.getByText('Stopp! Anna')).toBeVisible()
  }
  const beforeTheReveal = [...ben.received, ...carla.received].join('\n')
  expect(beforeTheReveal).toContain('"filled":5')
  for (const word of annasWords) {
    expect(beforeTheReveal).not.toContain(word)
  }
  expect(beforeTheReveal).not.toContain('"likely"')
  expect(beforeTheReveal).not.toMatch(/"table":\[[^\]]/)

  const annasFirstCell = (page: Page) =>
    cellsOf(page, categories[0]).filter({ hasText: annasWords[0] })
  for (const page of [anna, ben.page, carla.page]) {
    await expect(annasFirstCell(page)).toContainText('unbekannt', { timeout: 15_000 })
  }
  await expect(annasFirstCell(anna).getByRole('button', { name: 'Anzweifeln' })).toHaveCount(0)
  await annasFirstCell(ben.page).getByRole('button', { name: 'Anzweifeln' }).click()
  for (const page of [anna, ben.page, carla.page]) {
    await expect(annasFirstCell(page)).toContainText('angezweifelt')
    await expect(annasFirstCell(page)).toContainText('0 gilt · 1 gilt nicht')
  }
  await expect(annasFirstCell(anna).getByRole('button', { name: 'Gilt' })).toHaveCount(0)
  await annasFirstCell(carla.page).getByRole('button', { name: 'Gilt', exact: true }).click()
  for (const page of [anna, ben.page, carla.page]) {
    await expect(annasFirstCell(page)).toContainText('✓ gilt')
    await expect(annasFirstCell(page)).toContainText('1 gilt · 1 gilt nicht')
  }

  for (const page of [anna, ben.page, carla.page]) {
    await page.getByRole('button', { name: 'Fertig' }).click()
  }

  for (const page of [anna, ben.page, carla.page]) {
    await expect(
      page.getByRole('list', { name: 'Zwischenstand' }).getByRole('listitem'),
    ).toHaveText(['Anna 50 P', 'Ben 50 P', 'Carla 10 P'])
    await expect(page.getByText('Punkte im Durchgang: Rot 50 · Blau 10')).toBeVisible()
  }
})
