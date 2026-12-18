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
  showSettingsSection,
  watchOn,
} from './lobby'

test.afterEach(closeOpenDevices)

const TELEVISION = { viewport: { width: 1920, height: 1080 } }
const TEAM_OF: Record<string, 'Rot' | 'Blau'> = {
  Anna: 'Rot',
  Ben: 'Rot',
  Carla: 'Blau',
  Dirk: 'Blau',
}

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

// Screenshots for the pull request, only when asked for.
async function picture(page: Page, name: string) {
  const folder = process.env.TABOO_SCREENSHOTS
  if (folder) {
    await page.screenshot({ path: `${folder}/${name}.png` })
  }
}

async function addTaboo(
  page: Page,
  { turnsPerTeam, seconds, typed }: { turnsPerTeam: number; seconds: number; typed: boolean },
) {
  const menu = await openSettings(page, 'Playlist')
  const entries = menu.getByRole('listitem')
  const position = await entries.count()
  await menu.getByLabel('Rundentyp').selectOption({ label: 'Tabu' })
  await menu.getByRole('button', { name: 'Zur Playlist hinzufügen' }).click()
  await expect(entries).toHaveCount(position + 1)
  const round = (await showSettingsSection(page, 'Spiele')).getByRole('listitem').nth(position)
  await round.getByLabel('Züge je Team').fill(String(turnsPerTeam))
  await round.getByLabel('Sekunden je Zug').fill(String(seconds))
  if (typed) {
    await round.getByLabel('Erklären').selectOption({ label: 'Getippt (online ohne Anruf)' })
  }
  await round.getByRole('button', { name: `Runde ${position + 1} übernehmen` }).click()
  await expect(
    (await showSettingsSection(page, 'Playlist')).getByRole('listitem').nth(position),
  ).toContainText(`${seconds} s`)
  await closeSettings(page)
}

async function fourPlayers(browser: Parameters<typeof phone>[0]) {
  const anna = await phone(browser)
  const ben = await phone(browser)
  const carla = await phone(browser)
  const dirk = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Rot')
  await followInvitation(carla, anna)
  await joinRoom(carla, 'Carla', 'Blau')
  await followInvitation(dirk, anna)
  await joinRoom(dirk, 'Dirk', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Carla', 'Dirk'])
  return { Anna: anna, Ben: ben, Carla: carla, Dirk: dirk } as Record<string, Page>
}

/** The player whose phone offers Los, the other player of that team and a guardian. */
async function rolesOf(players: Record<string, Page>) {
  let explainer = ''
  await expect(async () => {
    const offering = []
    for (const [name, page] of Object.entries(players)) {
      if ((await page.getByRole('button', { name: 'Los' }).count()) > 0) {
        offering.push(name)
      }
    }
    expect(offering).toHaveLength(1)
    explainer = offering[0]
  }).toPass()
  const team = TEAM_OF[explainer]
  const guesser = Object.keys(players).find((name) => name !== explainer && TEAM_OF[name] === team)!
  const guardian = Object.keys(players).find((name) => TEAM_OF[name] !== team)!
  return { explainer, guesser, guardian, team }
}

async function runningTerm(page: Page) {
  const card = page.getByRole('region', { name: 'Karte' })
  await expect(card).toBeVisible()
  return (await card.locator('.font-display').textContent())!
}

test('four phones and a main screen play a spoken Tabu turn: Los, Richtig, Weiter and the buzzer of a guardian, and neither the guessing team nor the main screen gets the running card', async ({
  browser,
}) => {
  test.setTimeout(180_000)
  const players = await fourPlayers(browser)
  const screen = await (await device(browser, TELEVISION)).newPage()
  const onScreen = receivedBy(screen)
  await watchOn(screen, players.Anna)
  await addTaboo(players.Anna, { turnsPerTeam: 1, seconds: 30, typed: false })
  await expect(playlistOf(players.Dirk).getByRole('listitem')).toHaveText([
    /Tabu.*1 Zug je Team · 30 s · 5 Punkte · gesprochen · alle Pakete/,
  ])

  await players.Anna.getByRole('button', { name: 'Abend starten' }).click()

  const { explainer, guesser, guardian, team } = await rolesOf(players)
  const onGuesser = receivedBy(players[guesser])
  await players[guesser].reload()
  const roundView = screen.getByTestId('round-view')
  await expect(
    roundView.getByRole('heading', { name: `Gleich erklärt ${explainer} für Team ${team}` }),
  ).toBeVisible()
  await picture(screen, 'tv-ready')

  await players[explainer].getByRole('button', { name: 'Los' }).click()

  const first = await runningTerm(players[explainer])
  expect(await runningTerm(players[guardian])).toBe(first)
  await expect(players[guesser].getByText(`${explainer} erklärt`)).toBeVisible()
  await expect(players[guesser].getByRole('region', { name: 'Karte' })).toHaveCount(0)
  await expect(
    roundView.getByRole('heading', { name: `${explainer} erklärt für Team ${team}` }),
  ).toBeVisible()
  await expect(roundView).not.toContainText(first)
  expect(onScreen.strings).not.toContain(first)
  expect(onGuesser.strings).not.toContain(first)
  await picture(players[explainer], 'phone-explainer')
  await picture(players[guardian], 'phone-guardian')
  await picture(players[guesser], 'phone-guesser')

  await players[explainer].getByRole('button', { name: 'Richtig' }).click()
  const done = roundView.getByRole('list', { name: 'Erledigte Karten' })
  await expect(done.getByRole('listitem').filter({ hasText: first })).toContainText('erraten')
  const second = await runningTerm(players[explainer])
  expect(second).not.toBe(first)
  await players[explainer].getByRole('button', { name: 'Weiter' }).click()
  await expect(done.getByRole('listitem').filter({ hasText: second })).toContainText('übersprungen')
  const third = await runningTerm(players[explainer])
  expect(onScreen.strings).not.toContain(third)
  expect(onGuesser.strings).not.toContain(third)

  await players[guardian].getByRole('button', { name: 'Buzzer' }).click()
  await expect(roundView.getByText('Tabu!')).toBeVisible()
  await expect(done.getByRole('listitem').filter({ hasText: third })).toContainText(
    `Verstoß, gemeldet von ${guardian}`,
  )
  await expect(players[guesser].getByText('Punkte dieses Zugs: 0')).toBeVisible()
  await picture(screen, 'tv-violation')
  await expect(roundView.getByText('Tabu!')).toBeHidden({ timeout: 5_000 })
  await picture(screen, 'tv-turn')

  await expect(
    roundView.getByRole('heading', { name: new RegExp(`^Gleich erklärt .* für Team`) }),
  ).toBeVisible({ timeout: 40_000 })
  await expect(roundView.getByRole('region', { name: 'Voriger Zug' })).toContainText(
    `Voriger Zug: ${explainer} für Team ${team} – 0 Punkte`,
  )
  await picture(screen, 'tv-next-ready')
})

test('online without a call four phones play a typed Tabu turn: a hint with a forbidden word is refused, an allowed hint reaches everyone and a typed guess scores', async ({
  browser,
}) => {
  test.setTimeout(120_000)
  const players = await fourPlayers(browser)
  await addTaboo(players.Anna, { turnsPerTeam: 1, seconds: 60, typed: true })
  await players.Anna.getByRole('button', { name: 'Abend starten' }).click()
  const { explainer, guesser, guardian } = await rolesOf(players)
  await players[explainer].getByRole('button', { name: 'Los' }).click()

  const term = await runningTerm(players[explainer])
  const forbidden = await players[explainer]
    .getByRole('list', { name: 'Verbotene Wörter' })
    .getByRole('listitem')
    .first()
    .textContent()
  const hintField = players[explainer].getByRole('textbox', { name: 'Hinweis' })
  await hintField.fill(`Etwas mit ${forbidden}`)
  await players[explainer].getByRole('button', { name: 'Senden' }).click()
  await expect(players[explainer].getByRole('alert')).toHaveText(
    `Dein Hinweis enthält das verbotene Wort „${forbidden}“.`,
  )
  await expect(players[guesser].getByText(`Etwas mit ${forbidden}`)).toHaveCount(0)

  await hintField.fill('Xylofon Quiz')
  await players[explainer].getByRole('button', { name: 'Senden' }).click()
  const lines = players[guesser].getByRole('list', { name: 'Hinweise und Tipps' })
  await expect(lines).toContainText(`${explainer}: Xylofon Quiz`)
  await expect(players[guardian].getByRole('list', { name: 'Hinweise und Tipps' })).toContainText(
    'Xylofon Quiz',
  )

  await players[guesser].getByPlaceholder('Dein Tipp').fill('Ganz daneben')
  await players[guesser].getByRole('button', { name: 'Abschicken' }).click()
  await expect(lines).toContainText(`${guesser} tippt „Ganz daneben“ – daneben`)
  await picture(players[guesser], 'phone-typed-guesser')
  await picture(players[explainer], 'phone-typed-explainer')

  await players[guesser].getByPlaceholder('Dein Tipp').fill(term.toUpperCase())
  await players[guesser].getByRole('button', { name: 'Abschicken' }).click()
  const done = players[guardian].getByRole('list', { name: 'Erledigte Karten' })
  await expect(done.getByRole('listitem').filter({ hasText: term })).toContainText(
    `erraten von ${guesser}`,
  )
  await expect(players[guardian].getByText('Punkte dieses Zugs: 5')).toBeVisible()
})
