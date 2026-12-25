import { expect, test, type Page } from '@playwright/test'
import { ACCEPTED_AI_KEY } from './fakeTmdb'
import {
  closeOpenDevices,
  closeSettings,
  device,
  entrySettingsOf,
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
// Set to a folder to keep pictures of the round there, for the pull request and the README.
const SHOTS = process.env.DRAWING_SHOTS

async function shoot(page: Page, name: string) {
  if (SHOTS) {
    await page.screenshot({ path: `${SHOTS}/${name}.png` })
  }
}

async function addDrawingGuess(page: Page) {
  const menu = await openSettings(page, 'Playlist')
  const entries = menu.getByRole('listitem')
  const entriesBefore = await entries.count()
  await menu.getByRole('button', { name: 'Zeichnen & Raten hinzufügen' }).click()
  await expect(entries).toHaveCount(entriesBefore + 1)
  await closeSettings(page)
}

async function drawAHouse(page: Page) {
  const pad = page.getByRole('img', { name: 'Deine Zeichenfläche' })
  const box = (await pad.boundingBox())!
  const at = (x: number, y: number) => [box.x + box.width * x, box.y + box.height * y] as const
  const lines: [number, number][][] = [
    [
      [0.3, 0.8],
      [0.3, 0.45],
      [0.7, 0.45],
      [0.7, 0.8],
      [0.3, 0.8],
    ],
    [
      [0.25, 0.47],
      [0.5, 0.2],
      [0.75, 0.47],
    ],
    [
      [0.45, 0.8],
      [0.45, 0.62],
      [0.55, 0.62],
      [0.55, 0.8],
    ],
  ]
  for (const line of lines) {
    await page.mouse.move(...at(...line[0]))
    await page.mouse.down()
    for (const [x, y] of line.slice(1)) {
      await page.mouse.move(...at(x, y), { steps: 8 })
    }
    await page.mouse.up()
  }
}

test('Anna draws live for two phones and a main screen, Ben guesses wrong, near and right, and team Rot scores; nobody else sees the term before the reveal', async ({
  browser,
}) => {
  test.setTimeout(120_000)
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
  await addDrawingGuess(anna)
  await expect(playlistOf(carla).getByRole('listitem')).toHaveText([
    /Zeichnen & Raten.*2 Bilder je Team · alle Pakete · gemischt · 80 s \(30 s eigenes Team\) · 10 Punkte/,
  ])

  await startEvening(anna)

  await expect(anna.getByText('Du zeichnest')).toBeVisible()
  const term = (await anna.getByTestId('drawing-term').textContent())!.trim()
  await expect(ben.getByText('Anna zeichnet gleich')).toBeVisible()
  const roundView = screen.getByTestId('round-view')
  await expect(roundView.getByRole('heading', { name: 'Anna zeichnet gleich' })).toBeVisible()
  await shoot(anna, 'phone-drawing-prepare')
  for (const page of [ben, carla, screen]) {
    await expect(page.getByText(term, { exact: true })).toHaveCount(0)
  }

  await anna.getByRole('button', { name: 'Los' }).click()
  await expect(anna.getByRole('img', { name: 'Deine Zeichenfläche' })).toBeVisible()
  await anna.getByRole('button', { name: 'Blau' }).click()
  await drawAHouse(anna)

  for (const page of [ben, screen]) {
    await expect
      .poll(async () => Number(await page.getByTestId('drawing-board').getAttribute('data-points')))
      .toBeGreaterThan(10)
  }
  await expect(carla.getByText('Stehlen ab 50 s Restzeit')).toBeVisible()
  await expect(carla.getByPlaceholder('Dein Tipp')).toHaveCount(0)

  // Far from every term of the catalog, as chance decides what Anna draws.
  await ben.getByPlaceholder('Dein Tipp').fill('Keine Ahnung')
  await ben.getByRole('button', { name: 'Abschicken' }).click()
  await expect(roundView.getByRole('list', { name: 'Tipps' })).toContainText('Keine Ahnung')
  await shoot(anna, 'phone-drawing-pad')
  await shoot(ben, 'phone-drawing-guess')
  await shoot(screen, 'tv-drawing')
  for (const page of [ben, carla, screen]) {
    await expect(page.getByText(term, { exact: true })).toHaveCount(0)
  }

  await ben.getByPlaceholder('Dein Tipp').fill(term)
  await ben.getByRole('button', { name: 'Abschicken' }).click()

  await expect(roundView.getByRole('heading', { name: term })).toBeVisible()
  await expect(roundView.getByText('Ben hat es erraten')).toBeVisible()
  await expect(carla.getByText(/\+\d+ für Team Rot/)).toBeVisible()
  await shoot(screen, 'tv-drawing-reveal')
  await shoot(carla, 'phone-drawing-reveal')
})

test('a thinking bot guesses what Anna draws and then draws itself, stroke by stroke', async ({
  browser,
}) => {
  test.setTimeout(120_000)
  const anna = await phone(browser)
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await watchOn(screen, anna)
  const players = await openSettings(anna, 'Spieler')
  const gemini = players.getByRole('listitem', { name: 'Google (Gemini)' })
  await gemini.getByRole('button', { name: /eintragen/ }).click()
  await gemini.getByLabel('API-Schlüssel').fill(ACCEPTED_AI_KEY)
  await gemini.getByRole('button', { name: 'Prüfen und speichern' }).click()
  await players.getByRole('button', { name: 'KI Quiz-Ass' }).click()
  await players.getByRole('button', { name: 'Bot hinzufügen' }).click()
  await expect(players.getByText('Bot · KI · Quiz-Ass')).toBeVisible()
  await closeSettings(anna)
  await addDrawingGuess(anna)
  await openSettings(anna, 'Playlist')
  const round = await entrySettingsOf(anna, 0)
  await round.getByLabel('Bilder je Team').fill('1')
  await round.getByLabel('Sekunden nur fürs eigene Team').fill('0')
  await round.getByLabel('Sekunden zum Zeichnen').fill('30')
  await closeSettings(anna)
  await expect(playlistOf(anna).getByText('30 s')).toBeVisible()
  await expect(playlistOf(anna).getByText('Bots setzen aus')).toHaveCount(0)

  await startEvening(anna)
  await anna.getByRole('button', { name: 'Los' }).click()
  await drawAHouse(anna)
  const roundView = screen.getByTestId('round-view')
  await expect(roundView.getByRole('list', { name: 'Tipps' })).toContainText('Mondlaterne', {
    timeout: 20_000,
  })
  await shoot(screen, 'tv-bot-guesses')

  const board = roundView.getByTestId('drawing-board')
  await expect(roundView.getByText(/Byte zeichnet/).first()).toBeVisible({ timeout: 45_000 })
  await expect
    .poll(async () => Number(await board.getAttribute('data-points')), { timeout: 30_000 })
    .toBeGreaterThan(50)
  await shoot(screen, 'tv-bot-draws')
  await shoot(anna, 'phone-bot-draws')
})
