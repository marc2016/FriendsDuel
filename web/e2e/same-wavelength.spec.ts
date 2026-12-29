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
  startEvening,
  watchOn,
} from './lobby'

test.afterEach(closeOpenDevices)

const TELEVISION = { viewport: { width: 1920, height: 1080 } }
const DESKTOP = { viewport: { width: 1440, height: 900 } }
const TEAM_OF: Record<string, 'Rot' | 'Blau'> = {
  Anna: 'Rot',
  Ben: 'Rot',
  Eva: 'Rot',
  Carla: 'Blau',
  Dirk: 'Blau',
}

const atAComputer = (name: string) => name === 'Eva' || name === 'Dirk'

// The bar holds the controls of the game and, at its end, those of the room (issue 462).
async function expectClearOfTheEndOfTheBar(page: Page, control: string | RegExp) {
  const size = page.viewportSize()!
  for (const width of [1024, 1280, 1600]) {
    await page.setViewportSize({ width, height: size.height })
    const button = (await page.getByRole('button', { name: control }).boundingBox())!
    const leave = (await page.getByRole('button', { name: 'Raum verlassen' }).boundingBox())!
    expect(button.x + button.width, `at ${width} pixels`).toBeLessThanOrEqual(leave.x)
  }
  await page.setViewportSize(size)
}

// Set to a folder to keep pictures of the round there, for the pull request and the README.
async function shoot(page: Page, name: string) {
  const folder = process.env.WAVELENGTH_SHOTS
  if (folder) {
    await page.screenshot({ path: `${folder}/${name}.png`, scale: 'device' })
  }
}

/** The places of the target a device is sent over its socket, whatever the screen shows of them. */
function targetsSentTo(page: Page) {
  const targets: unknown[] = []
  const collect = (value: unknown) => {
    if (value === null || typeof value !== 'object') return
    for (const [key, inner] of Object.entries(value)) {
      if (key === 'target' && typeof inner === 'number') targets.push(inner)
      collect(inner)
    }
  }
  page.on('websocket', (socket) =>
    socket.on('framereceived', ({ payload }) => collect(JSON.parse(String(payload)))),
  )
  return targets
}

test('five players and a main screen play a turn: a hint, pointers that everybody sees move, side tips and the target, which nobody but the giver is sent before the reveal', async ({
  browser,
}) => {
  test.setTimeout(150_000)
  const players: Record<string, Page> = {
    Anna: await phone(browser),
    Ben: await phone(browser),
    Eva: await (await device(browser, DESKTOP)).newPage(),
    Carla: await phone(browser),
    Dirk: await (await device(browser, DESKTOP)).newPage(),
  }
  const screen = await (await device(browser, TELEVISION)).newPage()
  const sent = Object.fromEntries(
    Object.entries({ ...players, screen }).map(([name, page]) => [name, targetsSentTo(page)]),
  )
  await openRoom(players.Anna, 'Anna', 'Rot')
  for (const name of ['Ben', 'Eva', 'Carla', 'Dirk']) {
    await followInvitation(players[name], players.Anna)
    await joinRoom(players[name], name, TEAM_OF[name])
  }
  await expect(playersIn(players.Anna, 'Blau')).toHaveText(['Carla', 'Dirk'])
  await watchOn(screen, players.Anna)
  const menu = await openSettings(players.Anna, 'Playlist')
  await menu.getByRole('button', { name: 'Gleiche Welle hinzufügen' }).click()
  await expect(menu.getByRole('listitem')).toHaveCount(1)
  await closeSettings(players.Anna)

  await startEvening(players.Anna)

  let giver = ''
  await expect(async () => {
    for (const [name, page] of Object.entries(players)) {
      if (await page.getByLabel('Dein Hinweis').isVisible()) giver = name
    }
    expect(giver).not.toBe('')
  }).toPass()
  const guessers = Object.keys(players).filter(
    (name) => name !== giver && TEAM_OF[name] === TEAM_OF[giver],
  )
  const opponents = Object.keys(players).filter((name) => TEAM_OF[name] !== TEAM_OF[giver])
  await expect(players[giver].getByRole('img', { name: /Ziel bei \d+/ })).toBeVisible()

  await players[giver].getByLabel('Dein Hinweis').fill('Nummer 7')
  await players[giver].getByRole('button', { name: 'Hinweis geben' }).click()
  await expect(players[giver].getByText('Zahlen sind im Hinweis nicht erlaubt.')).toBeVisible()
  await players[giver].getByLabel('Dein Hinweis').fill('Tante Ernas Hutsammlung')
  await shoot(players[giver], 'giver')
  await players[giver].getByRole('button', { name: 'Hinweis geben' }).click()

  const stage = screen.getByTestId('round-view')
  await expect(
    stage.getByRole('heading', { name: `Hinweis von ${giver}: „Tante Ernas Hutsammlung“` }),
  ).toBeVisible()

  // The first drags the pointer right on the dial, everybody else sees it move.
  const dial = players[guessers[0]].getByTestId('wavelength-dial').first()
  const box = (await dial.boundingBox())!
  await players[guessers[0]].mouse.move(box.x + box.width / 2, box.y + box.height * 0.3)
  await players[guessers[0]].mouse.down()
  await players[guessers[0]].mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.5, {
    steps: 5,
  })
  await players[guessers[0]].mouse.up()
  const own = await players[guessers[0]].getByLabel('Dein Zeiger').inputValue()
  expect(Number(own)).toBeLessThan(40)
  await expect(stage.getByRole('img', { name: `Zeiger bei ${own} von 100` })).toBeVisible()
  for (const name of guessers) await shoot(players[name], `guesser-${name}`)
  await shoot(screen, 'tv-adjusting')
  // Who gives the hint is drawn, so a guesser sits at a computer only in some rounds.
  for (const name of guessers.filter(atAComputer)) {
    await expectClearOfTheEndOfTheBar(players[name], 'Hier einloggen')
  }
  for (const name of guessers) {
    await players[name].getByRole('button', { name: 'Hier einloggen' }).click()
  }
  for (const name of opponents) await shoot(players[name], `opponent-${name}`)

  for (const name of [...guessers, ...opponents, 'screen']) {
    expect(sent[name], `targets sent to ${name} before the reveal`).toEqual([])
  }
  expect(sent[giver].length).toBeGreaterThan(0)

  // The other team always has somebody at a computer.
  for (const name of opponents.filter(atAComputer)) {
    await expectClearOfTheEndOfTheBar(players[name], /Rechts/)
  }
  for (const name of opponents) {
    await players[name].getByRole('button', { name: /Rechts/ }).click()
  }

  await expect(stage.getByRole('img', { name: /Ziel bei \d+/ })).toBeVisible()
  await expect(
    stage.getByText(/^(Volltreffer|Knapp daneben|Am Rand|Daneben): (Rot|Blau) \+\d$/),
  ).toBeVisible()
  await screen.waitForTimeout(1000)
  await shoot(screen, 'tv-reveal')
  await shoot(players[guessers[0]], 'guesser-reveal')
  for (const [name, page] of Object.entries(players)) {
    await shoot(page, `reveal-${name}`)
  }
})

test('one player alone plays against bots, which give hints and set pointers themselves', async ({
  browser,
}) => {
  test.setTimeout(120_000)
  const anna = await (await device(browser, DESKTOP)).newPage()
  await anna.goto('/spiele/sameWavelength')
  await expect(anna.getByRole('button', { name: 'Mit Bots starten' })).toBeVisible()
  await shoot(anna, 'details')
  await anna.getByRole('button', { name: 'Mit Bots starten' }).click()

  await expect(anna.getByText(/Durchgang 1 von 6/)).toBeVisible({ timeout: 20_000 })
  const hint = anna.getByLabel('Dein Hinweis')
  await expect(hint.or(anna.getByText(/^Hinweis von .+: „.+“$/))).toBeVisible({ timeout: 40_000 })
  if (await hint.isVisible()) {
    await hint.fill('Tante Ernas Hutsammlung')
    await anna.getByRole('button', { name: 'Hinweis geben' }).click()
  }
  await expect(anna.getByText(/^Hinweis von .+: „.+“$/)).toBeVisible()
  await expect(anna.getByRole('img', { name: /Zeiger bei \d+/ })).toBeVisible({ timeout: 40_000 })
})
