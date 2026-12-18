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
  watchOn,
} from './lobby'

test.afterEach(closeOpenDevices)

const REVEAL = 15_000
const TELEVISION = { viewport: { width: 1920, height: 1080 } }

type Received = { strings: Set<string> }

// Everything a device receives over its socket, so that a test can look for a term in the data
// itself and not only on the screen.
function receivedBy(page: Page): Received {
  const received: Received = { strings: new Set() }
  page.on('websocket', (socket) =>
    socket.on('framereceived', ({ payload }) => {
      collectStrings(JSON.parse(String(payload)), received.strings)
    }),
  )
  return received
}

function collectStrings(value: unknown, strings: Set<string>) {
  if (typeof value === 'string') {
    strings.add(value)
  } else if (value !== null && typeof value === 'object') {
    Object.values(value).forEach((inner) => collectStrings(inner, strings))
  }
}

async function addWhoAmI(page: Page) {
  const menu = await openSettings(page, 'Playlist')
  const entries = menu.getByRole('listitem')
  const entriesBefore = await entries.count()
  await menu.getByLabel('Rundentyp').selectOption({ label: 'Wer bin ich?' })
  await menu.getByRole('button', { name: 'Zur Playlist hinzufügen' }).click()
  await expect(entries).toHaveCount(entriesBefore + 1)
  await closeSettings(page)
}

function standingsOn(page: Page) {
  return page.getByRole('list', { name: 'Spieler' })
}

async function termOf(page: Page, nickname: string) {
  const row = standingsOn(page).getByRole('listitem').filter({ hasText: nickname })
  return (await row.getByTestId('term').textContent())!
}

function itemsOf(page: Page, list: string) {
  return page.getByRole('list', { name: list }).getByRole('listitem')
}

function voteOn(page: Page) {
  return page.getByRole('region', { name: 'Abstimmung' })
}

async function vote(page: Page, answer: 'Ja' | 'Nein' | 'Weiß nicht') {
  await voteOn(page).getByRole('button', { name: answer }).click()
}

async function guess(page: Page, text: string) {
  await page.getByLabel('Tipp', { exact: true }).fill(text)
  await page.getByRole('button', { name: 'Tipp abgeben' }).click()
}

async function expectRoundViewWithoutScrolling(screen: Page) {
  const overflow = await screen.evaluate(() => ({
    down: document.documentElement.scrollHeight - document.documentElement.clientHeight,
    across: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  }))
  expect(overflow).toEqual({ down: 0, across: 0 })
  const roundView = screen.getByTestId('round-view')
  await expect(roundView).toBeInViewport({ ratio: 1 })
  const inside = await roundView.evaluate((view) => {
    const box = view.getBoundingClientRect()
    return Array.from(view.querySelectorAll('h2, p, li')).every((piece) => {
      const pieceBox = piece.getBoundingClientRect()
      return pieceBox.top >= box.top && pieceBox.bottom <= box.bottom
    })
  })
  expect(inside).toBe(true)
}

test('three phones without a main screen ask, vote and guess in a round of Who am I and see the reveal, and no phone receives its own term', async ({
  browser,
}) => {
  test.slow()
  const anna = await phone(browser)
  const ben = await phone(browser)
  const carla = await phone(browser)
  const received = { anna: receivedBy(anna), ben: receivedBy(ben), carla: receivedBy(carla) }
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Rot')
  await followInvitation(carla, anna)
  await joinRoom(carla, 'Carla', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Carla'])
  await addWhoAmI(anna)
  await expect(playlistOf(carla).getByRole('listitem')).toHaveText([
    /Wer bin ich\?.*alle Pakete · 5 Fragen · 60 s je Zug · max\. 15 min · 5 \+ 3 je übrige Frage/,
  ])

  await anna.getByRole('button', { name: 'Abend starten' }).click()

  for (const page of [anna, ben, carla]) {
    await expect(page.getByRole('heading', { name: 'Anna ist am Zug' })).toBeVisible()
  }
  await expect(anna.getByText('noch 5 Fragen')).toBeVisible()
  await expect(anna.getByRole('button', { name: 'Frage gestellt' })).toBeVisible()
  const terms = {
    anna: await termOf(ben, 'Anna'),
    ben: await termOf(carla, 'Ben'),
    carla: await termOf(anna, 'Carla'),
  }
  await expect(standingsOn(anna).getByRole('listitem').first()).toContainText('???')
  expect(received.anna.strings).not.toContain(terms.anna)
  expect(received.ben.strings).not.toContain(terms.ben)
  expect(received.carla.strings).not.toContain(terms.carla)

  await anna.getByPlaceholder('Deine Frage, z. B. Bin ich ein Mensch?').fill('Bin ich ein Mensch?')
  await anna.getByRole('button', { name: 'Abschicken' }).click()
  for (const page of [anna, ben, carla]) {
    await expect(voteOn(page).getByText('Bin ich ein Mensch?')).toBeVisible()
  }
  await expect(voteOn(anna).getByRole('button')).toHaveCount(0)
  await expect(voteOn(ben).getByText(`Begriff von Anna: ${terms.anna}`)).toBeVisible()
  await vote(ben, 'Ja')
  await expect(
    voteOn(carla).getByRole('list', { name: 'Abgestimmt' }).getByRole('listitem'),
  ).toHaveText(['Ben'])
  await expect(voteOn(ben).getByText('Deine Stimme: Ja')).toBeVisible()
  await vote(carla, 'Nein')
  await expect(itemsOf(anna, 'Dein Frageverlauf')).toHaveText([
    'Bin ich ein Mensch? – unklar (Ja 1 · Nein 1 · Weiß nicht 0)',
  ])

  for (const page of [anna, ben, carla]) {
    await expect(page.getByRole('heading', { name: 'Carla ist am Zug' })).toBeVisible()
  }
  await carla.getByRole('button', { name: 'Frage gestellt' }).click()
  await expect(voteOn(anna).getByText('Gesprochene Frage')).toBeVisible()
  await vote(anna, 'Ja')
  await vote(ben, 'Ja')
  await expect(itemsOf(carla, 'Dein Frageverlauf')).toHaveText(['gesprochene Frage – Ja (2)'])

  await expect(ben.getByRole('heading', { name: 'Ben ist am Zug' })).toBeVisible()
  expect(received.ben.strings).not.toContain(terms.ben)
  await guess(ben, terms.ben)
  for (const page of [anna, ben, carla]) {
    await expect(standingsOn(page).getByRole('listitem').filter({ hasText: 'Ben' })).toContainText(
      `${terms.ben}erraten · 20 Punkte`,
    )
  }

  await expect(anna.getByRole('heading', { name: 'Anna ist am Zug' })).toBeVisible()
  expect(received.anna.strings).not.toContain(terms.anna)
  await guess(anna, terms.anna)

  await expect(carla.getByRole('heading', { name: 'Carla ist am Zug' })).toBeVisible()
  await guess(carla, 'Zzzz Quatsch')
  await expect(voteOn(anna).getByText('Ist es ‚Zzzz Quatsch‘?')).toBeVisible()
  await vote(anna, 'Nein')
  await vote(ben, 'Nein')
  await expect(itemsOf(carla, 'Dein Frageverlauf')).toHaveText([
    'gesprochene Frage – Ja (2)',
    'Tipp: Zzzz Quatsch – falsch',
  ])
  expect(received.carla.strings).not.toContain(terms.carla)
  await guess(carla, terms.carla)

  for (const page of [anna, ben, carla]) {
    await expect(itemsOf(page, 'Auflösung')).toHaveText([
      `Anna${terms.anna}17 Punkte`,
      `Carla${terms.carla}14 Punkte`,
      `Ben${terms.ben}20 Punkte`,
    ])
    await expect(page.getByText('Punkte der Runde: Rot 19 · Blau 14')).toBeVisible()
  }
  await expect(anna.getByRole('heading', { name: 'Rot gewinnt' })).toBeVisible({
    timeout: REVEAL + 5_000,
  })
})

test('a main screen of 1920 × 1080 shows without scrolling who is at turn, the history, the running question with who has voted and the standing, later the reveal, without unguessed terms and without controls', async ({
  browser,
}) => {
  test.slow()
  const anna = await phone(browser)
  const ben = await phone(browser)
  const carla = await phone(browser)
  const screen = await (await device(browser, TELEVISION)).newPage()
  const receivedByScreen = receivedBy(screen)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Rot')
  await followInvitation(carla, anna)
  await joinRoom(carla, 'Carla', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Carla'])
  await watchOn(screen, anna)
  await addWhoAmI(anna)

  await anna.getByRole('button', { name: 'Abend starten' }).click()

  await expect(anna.getByRole('heading', { name: 'Anna ist am Zug' })).toBeVisible()
  const terms = {
    anna: await termOf(ben, 'Anna'),
    ben: await termOf(carla, 'Ben'),
    carla: await termOf(anna, 'Carla'),
  }
  await anna.getByPlaceholder('Deine Frage, z. B. Bin ich ein Mensch?').fill('Bin ich ein Mensch?')
  await anna.getByRole('button', { name: 'Abschicken' }).click()
  await vote(ben, 'Ja')
  const roundView = screen.getByTestId('round-view')
  await expect(roundView.getByRole('heading', { name: 'Anna' })).toBeVisible()
  await expect(roundView.getByText('Bin ich ein Mensch?')).toBeVisible()
  await expect(itemsOf(screen, 'Abstimmende')).toHaveText(['Carla', 'Ben✓ hat gestimmt'])
  await expect(itemsOf(screen, 'Stand')).toHaveText([
    'Anna1 von 5 Fragen',
    'Carla0 von 5 Fragen',
    'Ben0 von 5 Fragen',
  ])
  await expectRoundViewWithoutScrolling(screen)
  await expect(screen.getByRole('button', { name: 'Ja' })).toBeHidden()
  await expect(screen.getByRole('textbox')).toHaveCount(0)

  await vote(carla, 'Ja')
  await expect(screen.getByRole('status')).toHaveText('Anna: Bin ich ein Mensch? – Ja (2)')
  await guess(carla, terms.carla)
  await expect(itemsOf(screen, 'Stand').nth(1)).toHaveText(`Carla${terms.carla}erraten · 20 Punkte`)
  expect(receivedByScreen.strings).toContain(terms.carla)
  expect(receivedByScreen.strings).not.toContain(terms.anna)
  expect(receivedByScreen.strings).not.toContain(terms.ben)

  await guess(ben, terms.ben)
  await expect(itemsOf(screen, 'Frageverlauf von Anna')).toHaveText([
    'Bin ich ein Mensch? – Ja (2)',
  ])
  await guess(anna, terms.anna)
  await expect(itemsOf(screen, 'Auflösung')).toHaveText([
    `Anna${terms.anna}17 Punkte`,
    `Carla${terms.carla}20 Punkte`,
    `Ben${terms.ben}20 Punkte`,
  ])
  await expectRoundViewWithoutScrolling(screen)
})
