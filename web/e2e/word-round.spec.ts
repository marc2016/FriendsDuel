import { expect, test, type Page } from '@playwright/test'
import {
  chooseLook,
  closeOpenDevices,
  closeSettings,
  entrySettingsOf,
  device,
  followInvitation,
  joinRoom,
  openRoom,
  openSettings,
  phone,
  playersIn,
  playlistOf,
  showSettingsSection,
  watchOn,
  startEvening,
} from './lobby'
import { settled } from './helpers'

test.afterEach(closeOpenDevices)

const LAPTOP = { viewport: { width: 1366, height: 768 } }
const TELEVISION = { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 }

async function addWordRound(page: Page) {
  const menu = await openSettings(page, 'Playlist')
  const entries = menu.getByRole('listitem')
  const entriesBefore = await entries.count()
  await menu.getByRole('button', { name: 'Stadt, Land, Fluss hinzufügen' }).click()
  await expect(entries).toHaveCount(entriesBefore + 1)
  await closeSettings(page)
}

async function playWithCategories(page: Page, categories: number) {
  await openSettings(page, 'Playlist')
  const round = await entrySettingsOf(page, 0)
  await round.getByLabel('Zahl der Kategorien').fill(String(categories))
  await expect(
    (await showSettingsSection(page, 'Playlist')).getByRole('listitem').first(),
  ).toContainText(`3 × ${categories} Kategorien`)
  await closeSettings(page)
}

/** The pack with the longest names, such as „Gegenstand im Haushalt“. */
async function playWithLongCategories(page: Page) {
  await openSettings(page, 'Playlist')
  const round = await entrySettingsOf(page, 0)
  await round.getByLabel('Paket').selectOption({ label: 'Alltag & Zuhause' })
  await expect(
    (await showSettingsSection(page, 'Playlist')).getByRole('listitem').first(),
  ).toContainText('3 × 5 Kategorien · Alltag & Zuhause')
  await closeSettings(page)
}

async function expectRoundViewWithoutScrolling(screen: Page) {
  const overflow = await screen.evaluate(() => ({
    down: document.documentElement.scrollHeight - document.documentElement.clientHeight,
    across: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  }))
  expect(overflow).toEqual({ down: 0, across: 0 })
  const roundView = screen.getByTestId('round-view')
  await expect(roundView).toBeInViewport({ ratio: 1 })
  const outside = await roundView.evaluate((view) => {
    const box = view.getBoundingClientRect()
    return Array.from(
      view.querySelectorAll('li, p, [role="cell"], [role="rowheader"], [role="columnheader"]'),
    )
      .filter((piece) => {
        const pieceBox = piece.getBoundingClientRect()
        return (
          pieceBox.top < box.top ||
          pieceBox.bottom > box.bottom ||
          pieceBox.left < box.left ||
          pieceBox.right > box.right ||
          piece.scrollHeight > piece.clientHeight + 1 ||
          piece.scrollWidth > piece.clientWidth + 1
        )
      })
      .map((piece) => piece.textContent)
  })
  expect(outside).toEqual([])
}

async function writeAll(page: Page, words: (category: number) => string) {
  const fields = page.getByRole('textbox')
  const categories = await fields.count()
  for (let category = 0; category < categories; category++) {
    const label = (await fields
      .nth(category)
      .evaluate((field) => (field as HTMLInputElement).labels![0].textContent!))!
    await write(page, label, words(category))
  }
}

async function phoneWithReceivedData(browser: Parameters<typeof phone>[0]) {
  const page = await (await device(browser)).newPage()
  const received: string[] = []
  page.on('websocket', (connection) =>
    connection.on('framereceived', (frame) => received.push(String(frame.payload))),
  )
  return { page, received }
}

// Exact, because the categories are drawn and one name can be part of another: Spiel, Schauspielstar.
async function write(page: Page, category: string, word: string) {
  const field = page.getByRole('textbox', { name: category, exact: true })
  await field.fill(word)
  await field.press('Enter')
  await expect(field).toHaveAccessibleDescription('✓ Gespeichert')
}

function cellsOf(page: Page, category: string) {
  return page.getByRole('list', { name: category, exact: true }).getByRole('listitem')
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

  await startEvening(anna)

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

test('a main screen of 1920 × 1080 shows letter, categories and the progress of every player with a stop banner while the players write, then the table with all fields, without input and without an answer before the reveal', async ({
  browser,
}) => {
  test.setTimeout(90_000)
  const anna = await phone(browser)
  const ben = await phone(browser)
  const carla = await phone(browser)
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Rot')
  await followInvitation(carla, anna)
  await joinRoom(carla, 'Carla', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Carla'])
  await watchOn(screen, anna)
  await addWordRound(anna)
  await playWithLongCategories(anna)

  await startEvening(anna)

  const roundView = screen.getByTestId('round-view')
  await expect(roundView.getByText('Durchgang 1 von 3')).toBeVisible()
  const letter = (await anna.getByTestId('word-round-letter').textContent())!
  await expect(roundView.getByText(letter, { exact: true })).toBeVisible()
  await expect(
    roundView.getByRole('list', { name: 'Kategorien' }).getByRole('listitem'),
  ).toHaveCount(5)
  const annasWords = Array.from({ length: 5 }, (_, index) => `${letter}qanna${index}`)
  await writeAll(anna, (category) => annasWords[category])
  await writeAll(ben, (category) => `${letter}qben${category}`)
  await writeAll(carla, () => `${letter}qcarla`)
  await expect(
    roundView.getByRole('list', { name: 'Fortschritt' }).getByRole('listitem'),
  ).toHaveText(['Anna 5/5', 'Ben 5/5', 'Carla 5/5'])

  await anna.getByRole('button', { name: 'Stopp' }).click()

  await expect(roundView.getByText('Stopp! Anna')).toBeVisible()
  for (const word of annasWords) {
    await expect(roundView).not.toContainText(word)
  }
  await expect(roundView.getByRole('table')).toHaveCount(0)
  await settled(screen)
  await expectRoundViewWithoutScrolling(screen)

  const table = roundView.getByRole('table', { name: 'Auflösung' })
  await expect(table).toBeVisible({ timeout: 15_000 })
  await expect(table.getByRole('columnheader')).toHaveText([
    letter,
    'Anna',
    'Ben',
    'Carla',
    'Auch möglich',
  ])
  await expect(table.getByRole('rowheader')).toHaveCount(6)
  for (const word of annasWords) {
    await expect(table).toContainText(word)
  }
  await expect(screen.getByRole('textbox')).toHaveCount(0)
  await expect(roundView.getByRole('button')).toHaveCount(0)
  await settled(screen)
  await expectRoundViewWithoutScrolling(screen)

  for (const page of [anna, ben, carla]) {
    await page.getByRole('button', { name: 'Fertig' }).click()
  }

  await expect(screen.getByText('Gleich geht es weiter')).toBeVisible()
  await expect(roundView.getByText(/^Punkte im Durchgang: Rot \d+ · Blau \d+$/)).toBeVisible()
  await expect(table.getByRole('rowheader', { name: 'Punkte' })).toBeVisible()
  await settled(screen)
  await expectRoundViewWithoutScrolling(screen)
})

for (const look of ['Pixel', 'Trickfilm'] as const) {
  test(`a main screen of 1920 × 1080 cuts off no answer on two lines with 4 players and 6 categories in the look ${look}`, async ({
    browser,
  }) => {
    test.setTimeout(90_000)
    const anna = await phone(browser)
    await openRoom(anna, 'Anna', 'Rot')
    const others: Page[] = []
    for (const [name, team] of [
      ['Ben', 'Blau'],
      ['Carla', 'Rot'],
      ['Dirk', 'Blau'],
    ] as const) {
      const player = await phone(browser)
      await followInvitation(player, anna)
      await joinRoom(player, name, team)
      others.push(player)
    }
    await expect(playersIn(anna, 'Blau')).toHaveCount(2)
    await chooseLook(anna, look)
    const screen = await (await device(browser, TELEVISION)).newPage()
    await watchOn(screen, anna)
    await addWordRound(anna)
    await playWithCategories(anna, 6)
    await startEvening(anna)
    const letter = (await anna.getByTestId('word-round-letter').textContent())!
    for (const page of [anna, ...others]) {
      await writeAll(page, (category) => `${letter}qwwwwwwwww nwwwwwww${category}`)
    }

    await anna.getByRole('button', { name: 'Stopp' }).click()

    const table = screen.getByRole('table', { name: 'Auflösung' })
    await expect(table).toBeVisible({ timeout: 15_000 })
    await expect(table.getByRole('cell').filter({ hasText: `${letter}qw` })).toHaveCount(24)
    await settled(screen)
    await expectRoundViewWithoutScrolling(screen)
  })
}

test('a main screen of 1920 × 1080 and a laptop show 10 players with 6 categories without scrolling, first writing and then all 60 fields, on the laptop a category at a time', async ({
  browser,
}) => {
  test.setTimeout(180_000)
  const anna = await (await device(browser, LAPTOP)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  const others: Page[] = []
  for (let place = 2; place <= 10; place++) {
    const player = await phone(browser)
    await followInvitation(player, anna)
    await joinRoom(
      player,
      place === 2 ? 'Maximilian-Alexander' : `Kandidat ${place}`,
      place % 2 === 0 ? 'Blau' : 'Rot',
    )
    others.push(player)
  }
  await expect(playersIn(anna, 'Blau')).toHaveCount(5)
  const screen = await (await device(browser, TELEVISION)).newPage()
  await watchOn(screen, anna)
  await addWordRound(anna)
  await playWithCategories(anna, 6)

  await startEvening(anna)

  const roundView = screen.getByTestId('round-view')
  await expect(
    roundView.getByRole('list', { name: 'Kategorien' }).getByRole('listitem'),
  ).toHaveCount(6)
  const letter = (await anna.getByTestId('word-round-letter').textContent())!
  const players = [anna, ...others]
  for (const [place, page] of players.entries()) {
    await writeAll(
      page,
      (category) => `${letter}qwort${place}x${category}${place % 3 === 0 ? 'nnnn' : ''}`,
    )
  }
  await expect(
    roundView.getByRole('list', { name: 'Fortschritt' }).getByRole('listitem'),
  ).toHaveCount(10)
  await anna.getByRole('button', { name: 'Stopp' }).click()
  await expect(roundView.getByText('Stopp! Anna')).toBeVisible()
  await settled(screen)
  await expectRoundViewWithoutScrolling(screen)

  const table = roundView.getByRole('table', { name: 'Auflösung' })
  await expect(table).toBeVisible({ timeout: 15_000 })
  await expect(table.getByRole('columnheader')).toHaveCount(12)
  await expect(table.getByRole('cell').filter({ hasText: `${letter}qwort` })).toHaveCount(60)
  await settled(screen)
  await expectRoundViewWithoutScrolling(screen)
  const pages = anna.getByRole('region', { name: 'Wörter' })
  for (let page = 1; page <= 6; page++) {
    await expect(pages.getByText(`${page} von 6`)).toBeVisible()
    await expect(pages.getByRole('listitem')).toHaveCount(10)
    expect(
      await anna.evaluate(() => document.documentElement.scrollHeight - window.innerHeight),
    ).toBeLessThanOrEqual(0)
    if (page < 6) await pages.getByRole('button', { name: 'Nächste Seite' }).click()
  }
})
