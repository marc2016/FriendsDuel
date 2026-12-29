import {
  expect,
  test,
  type Browser,
  type BrowserContext,
  type Page,
  type WebSocketRoute,
} from '@playwright/test'
import { installFakeAudioContext, namesOf } from '../src/test/FakeAudioContext'
import {
  addSurveyBoard,
  addTestRound,
  closeOpenDevices,
  device,
  figureIn,
  followInvitation,
  invitationLink,
  joinRoom,
  openRoom,
  phone,
  playersIn,
  openSettings,
  roomCode,
  roundStartBandOf,
  roundStartBandPlayed,
  startRoundAndWatchBand,
  scoreboardOf,
  startEvening,
  showOnPhonesToo,
} from './lobby'
import {
  connectionSwitchOf,
  expectNicknamesOfARowOnOneLine,
  expectNoHorizontalScrolling,
  expectTextContrastOfAtLeast4_5,
  overlap,
  settled,
} from './helpers'

test.afterEach(closeOpenDevices)

test('the players see how many devices watch, until these stop', async ({ browser }) => {
  const anna = await phone(browser)
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await anna.getByRole('button', { name: 'Admin-Menü' }).click()
  await expect(anna.getByRole('dialog')).not.toContainText('schaut zu')
  await anna.keyboard.press('Escape')

  await watch(screen, anna)
  await anna.getByRole('button', { name: 'Admin-Menü' }).click()
  await expect(anna.getByRole('dialog').getByTitle('1 Gerät schaut zu')).toBeVisible()

  await screen.close()
  await expect(anna.getByRole('dialog').getByTitle('1 Gerät schaut zu')).toBeHidden()
})

const TELEVISION = { viewport: { width: 1920, height: 1080 } }

async function watch(screen: Page, memberOfRoom: Page) {
  await followInvitation(screen, memberOfRoom)
  await screen.getByRole('button', { name: 'Zuschauen' }).click()
  await expect(screen.getByRole('main', { name: 'Zuschaueransicht' })).toBeVisible()
}

async function withFakeAudio(context: BrowserContext, { startsRunning = false } = {}) {
  await context.addInitScript(installFakeAudioContext, { startsRunning })
  return context
}

async function soundsPlayedBy(page: Page) {
  return namesOf(await page.evaluate(() => window.playedSounds))
}

function upcomingOn(page: Page) {
  return page.getByRole('region', { name: 'Als Nächstes' })
}

function readyLampsOn(page: Page) {
  return page.getByRole('img', { name: 'ist fertig' })
}

/** The lamps at the desks come with the announcement, after the standings of six seconds. */
const AFTER_THE_STANDINGS = { timeout: 15_000 }

function soundUnlockBandOf(page: Page) {
  return page.getByText('Ton an – einmal klicken oder tippen')
}

async function expectAllInViewWithoutScrolling(screen: Page, ...shown: string[]) {
  const overflow = await screen.evaluate(() => ({
    down: document.documentElement.scrollHeight - document.documentElement.clientHeight,
    across: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  }))
  expect(overflow).toEqual({ down: 0, across: 0 })
  expect(await textOutsideTheScreen(screen)).toEqual([])
  for (const region of shown) {
    await expect(screen.getByRole('region', { name: region })).toBeInViewport({ ratio: 1 })
  }
}

function textOutsideTheScreen(screen: Page) {
  return screen.evaluate(() => {
    const outside: string[] = []
    const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    while (texts.nextNode()) {
      const text = texts.currentNode
      const range = document.createRange()
      range.selectNodeContents(text)
      const box = range.getBoundingClientRect()
      if (
        text.textContent!.trim() &&
        (box.left < 0 || box.top < 0 || box.right > innerWidth || box.bottom > innerHeight)
      ) {
        outside.push(text.textContent!)
      }
    }
    return outside
  })
}

test('on a 1920 × 1080 screen the lobby, a test round and the result fit without scrolling', async ({
  browser,
}) => {
  // Takes over 20 seconds on a usual runner, so a slow one needs more than the usual 30.
  test.setTimeout(60_000)
  const anna = await phone(browser)
  const ben = await phone(browser)
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])

  await watch(screen, anna)

  const invitation = screen.getByRole('region', { name: 'Einladung' })
  await expect(invitation).toContainText((await invitationLink(anna).textContent())!)
  await expect(playersIn(screen, 'Rot')).toHaveText(['Anna'])
  await expect(playersIn(screen, 'Blau')).toHaveText(['Ben'])
  await expectAllInViewWithoutScrolling(screen, 'Einladung', 'Team Rot', 'Team Blau')
  await expectTextContrastOfAtLeast4_5(screen)

  await addTestRound(anna, 30)
  // Measured from before the start on, because the band stands for two seconds only. The camera
  // still moves closer, so both are measured in the same frame.
  const [bandReachesIntoRound] = await Promise.all([
    roundStartBandOf(screen).evaluate(
      async (band) => {
        await Promise.all(band.getAnimations().map((popping) => popping.finished))
        const roundView = document.querySelector('[data-testid="round-view"]')!
        return band.getBoundingClientRect().bottom - roundView.getBoundingClientRect().top
      },
      undefined,
      { timeout: 30_000 },
    ),
    startRoundAndWatchBand(
      () => startEvening(anna),
      { number: 1, count: 1 },
      { Fernseher: screen },
    ),
  ])
  expect(bandReachesIntoRound).toBeLessThanOrEqual(0)
  await expect(screen.getByText('Runde 1 von 1', { exact: true })).toBeVisible()
  await expect(screen.getByRole('timer', { name: 'Restzeit' })).toBeInViewport({ ratio: 1 })
  await expectAllInViewWithoutScrolling(screen, 'Punktestand', 'Runde', 'Raum-Code')
  const roundView = (await screen.getByTestId('round-view').boundingBox())!
  expect(roundView.width).toBeGreaterThanOrEqual(950)
  expect(roundView.height).toBeGreaterThanOrEqual(650)
  expect(roundView.width / roundView.height).toBeGreaterThanOrEqual(1.3)
  expect(roundView.width / roundView.height).toBeLessThanOrEqual(1.55)
  await expectTextContrastOfAtLeast4_5(screen)

  await ben.getByRole('button', { name: 'Buzzer' }).click()
  await expect(screen.getByRole('heading', { name: 'Blau gewinnt' })).toBeVisible()
  await expect(scoreboardOf(screen)).toHaveText(/Rot\s*0.*Blau\s*30/)
  await expectAllInViewWithoutScrolling(screen, 'Team Rot', 'Team Blau', 'Ergebnis', 'Raum-Code')
  await expect(screen.getByRole('region', { name: 'Ergebnis' })).not.toContainText('zuerst')
  await expect(figureIn(screen, 'Blau', 'Ben')).toHaveAttribute('data-mood', 'happy')
  await expect(figureIn(screen, 'Rot', 'Anna')).toHaveAttribute('data-mood', 'sad')
  const podiumOfRed = (await screen.getByRole('region', { name: 'Team Rot' }).boundingBox())!
  const podiumOfBlue = (await screen.getByRole('region', { name: 'Team Blau' }).boundingBox())!
  const result = (await screen.getByRole('region', { name: 'Ergebnis' }).boundingBox())!
  // The winners stand in the middle below the wall, the other team on its own side.
  expect(podiumOfRed.x + podiumOfRed.width).toBeLessThanOrEqual(podiumOfBlue.x)
  expect(result.y + result.height).toBeLessThanOrEqual(podiumOfBlue.y)
  // Confetti falls over the text for four seconds after the winners got the trophy.
  await expect(screen.getByTestId('confetti')).toBeHidden({ timeout: 9_000 })
  await expectTextContrastOfAtLeast4_5(screen)
})

async function twelvePlayersEightOfThemInRed(browser: Browser) {
  const anna = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  const red = ['Anna']
  const blue: string[] = []
  for (let place = 2; place <= 12; place++) {
    const player = await phone(browser)
    const nickname = place === 2 ? 'Maximilian-Alexander' : `Kandidat ${place}`
    const team = place <= 8 ? 'Rot' : 'Blau'
    await followInvitation(player, anna)
    await joinRoom(player, nickname, team)
    ;(team === 'Rot' ? red : blue).push(nickname)
  }
  await expect(playersIn(anna, 'Blau')).toHaveCount(4)
  return { anna, red, blue }
}

test('with twelve players, eight of them in team red, a 1920 × 1080 television stands all figures with nicknames on the podium of red on the left and of blue on the right, the test round in the middle between them, without scrolling', async ({
  browser,
}) => {
  test.setTimeout(90_000)
  const { anna, red, blue } = await twelvePlayersEightOfThemInRed(browser)
  await expectNicknamesOfARowOnOneLine(anna.getByRole('region', { name: 'Team Rot' }))
  await expectNicknamesOfARowOnOneLine(anna.getByRole('region', { name: 'Team Blau' }))
  const screen = await (await device(browser, TELEVISION)).newPage()
  await watch(screen, anna)
  await addTestRound(anna, 30)

  await startRoundAndWatchBand(
    () => startEvening(anna),
    { number: 1, count: 1 },
    { Fernseher: screen },
  )

  await expect(screen.getByText('Runde 1 von 1', { exact: true })).toBeVisible()
  await expect(playersIn(screen, 'Rot')).toHaveText(red)
  await expect(playersIn(screen, 'Blau')).toHaveText(blue)
  await expectNicknamesOfARowOnOneLine(screen.getByRole('region', { name: 'Team Rot' }))
  await expectNicknamesOfARowOnOneLine(screen.getByRole('region', { name: 'Team Blau' }))
  await expectAllInViewWithoutScrolling(
    screen,
    'Team Rot',
    'Team Blau',
    'Punktestand',
    'Runde',
    'Raum-Code',
  )
  for (const figure of await screen
    .getByRole('region', { name: 'Punktestand' })
    .getByRole('img')
    .all()) {
    await expect(figure).toBeInViewport({ ratio: 1 })
  }
  const podiumOfRed = (await screen.getByRole('region', { name: 'Team Rot' }).boundingBox())!
  const podiumOfBlue = (await screen.getByRole('region', { name: 'Team Blau' }).boundingBox())!
  const roundView = (await screen.getByTestId('round-view').boundingBox())!
  expect(podiumOfRed.x + podiumOfRed.width).toBeLessThanOrEqual(roundView.x)
  expect(roundView.x + roundView.width).toBeLessThanOrEqual(podiumOfBlue.x)
  for (const shownByTheFrame of [
    screen.getByText(/^Am Zug/),
    screen.getByRole('timer', { name: 'Restzeit' }),
    screen.getByText('Runde 1 von 1', { exact: true }),
  ]) {
    const box = (await shownByTheFrame.boundingBox())!
    expect(overlap(box, podiumOfRed) || overlap(box, podiumOfBlue)).toBe(false)
  }
  // The view fills the area and reaches beyond it by its own margin of 2cqmin on the left and right,
  // so that its panels end in line with the bar below (issue 208).
  const view = (await screen.getByTestId('round-view').locator('> *').boundingBox())!
  const margin = 0.02 * Math.min(roundView.width, roundView.height)
  expect(view.y).toBeCloseTo(roundView.y, 0)
  expect(view.height).toBeCloseTo(roundView.height, 0)
  expect(view.x).toBeCloseTo(roundView.x - margin, 0)
  expect(view.width).toBeCloseTo(roundView.width + 2 * margin, 0)
})

type SeenRoomView = { type: string; phase: string; match: { round: object } }

// The test round lets everybody act at once, so the turn is handed on in the views the screen sees.
async function turnHandedOnBeforeTheScreenOf(screen: Page) {
  let toScreen: WebSocketRoute | undefined
  let latestView: SeenRoomView | undefined
  await screen.routeWebSocket(/\/ws$/, (route) => {
    toScreen = route
    route.connectToServer().onMessage((message) => {
      const received = JSON.parse(message as string) as SeenRoomView
      if (received.type === 'roomView') {
        latestView = received
      }
      route.send(message)
    })
  })
  return async (atTurn: string[]) => {
    await expect.poll(() => latestView?.phase).toBe('ROUND')
    const { match } = latestView!
    toScreen!.send(
      JSON.stringify({
        ...latestView,
        match: { ...match, round: { ...match.round, atTurn, everyoneAtTurn: false } },
      }),
    )
  }
}

function spotlitFiguresOn(screen: Page) {
  return screen
    .getByRole('listitem')
    .filter({ has: screen.getByTestId('podium-spotlight') })
    .getByRole('img')
}

test('the spotlight on the television moves with the turn from figure to figure and stands still on a screen without animations', async ({
  browser,
}) => {
  // Opens four devices, so a slow runner needs more than the usual 30 seconds.
  test.setTimeout(60_000)
  const anna = await phone(browser)
  const ben = await phone(browser)
  const screen = await (await device(browser, TELEVISION)).newPage()
  const stillScreen = await (
    await device(browser, { ...TELEVISION, reducedMotion: 'reduce' })
  ).newPage()
  const handOnTheTurnOn = [
    await turnHandedOnBeforeTheScreenOf(screen),
    await turnHandedOnBeforeTheScreenOf(stillScreen),
  ]
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await watch(screen, anna)
  await watch(stillScreen, anna)
  await addTestRound(anna, 30)
  await startEvening(anna)
  await expect(screen.getByText('Runde 1 von 1', { exact: true })).toBeVisible()
  await expect(spotlitFiguresOn(screen)).toHaveCount(0)

  for (const handOnTheTurn of handOnTheTurnOn) {
    await handOnTheTurn(['Anna'])
  }
  for (const page of [screen, stillScreen]) {
    await expect(spotlitFiguresOn(page)).toHaveAccessibleName('Anna')
  }

  for (const handOnTheTurn of handOnTheTurnOn) {
    await handOnTheTurn(['Ben'])
  }
  for (const page of [screen, stillScreen]) {
    await expect(spotlitFiguresOn(page)).toHaveAccessibleName('Ben')
    await expect(page.getByTestId('podium-spotlight')).toBeVisible()
  }
  await expect(stillScreen.getByTestId('podium-spotlight')).toHaveCSS('animation-name', 'none')
  await expect(stillScreen.getByTestId('podium-spotlight')).toHaveCSS('transition-duration', '0s')
})

test('the hint of a score correction on a 1920 × 1080 television sits at the top of the stage, covering neither the room code nor the points on the podiums nor the round view', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await watch(screen, anna)
  await addTestRound(anna, 30)
  await startEvening(anna)
  await expect(screen.getByText('Runde 1 von 1', { exact: true })).toBeVisible()

  const menu = await openSettings(anna, 'Punkte')
  await menu.getByLabel('Team').selectOption({ label: 'Rot' })
  await menu.getByLabel('Punkte dazu (+) oder ab (−)').fill('20')
  await menu.getByRole('button', { name: 'Korrigieren' }).click()

  const notice = screen.getByText(/^Punkte korrigiert:/)
  await expect(notice).toBeVisible()
  // It bounces a little beyond its place while it pops in, and the camera may still move closer.
  await notice.evaluate((hint) =>
    Promise.all(
      document
        .getAnimations()
        .filter(({ effect }) => (effect as KeyframeEffect).target?.contains(hint))
        .map((animation) => animation.finished),
    ),
  )
  const box = (await notice.boundingBox())!
  const roundView = (await screen.getByTestId('round-view').boundingBox())!
  expect(box.y + box.height).toBeLessThanOrEqual(roundView.y)
  for (const covered of [
    screen.getByRole('region', { name: 'Raum-Code' }),
    screen.getByRole('group', { name: 'Rot 20' }),
    screen.getByRole('group', { name: 'Blau 0' }),
  ]) {
    expect(overlap(box, (await covered.boundingBox())!)).toBe(false)
  }
})

test('two screens follow an evening of two phones, and a screen that lost its connection is back on the current state by itself', async ({
  browser,
}) => {
  // The standings between the two games add six seconds to the evening.
  test.slow()
  const anna = await phone(browser)
  const ben = await phone(browser)
  const screen = await (await device(browser, TELEVISION)).newPage()
  const secondScreen = await (await device(browser, TELEVISION)).newPage()
  const connectionOfScreen = await connectionSwitchOf(screen)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await watch(screen, anna)
  await secondScreen.goto('/')
  await secondScreen.getByLabel('Raum-Code').fill((await roomCode(anna).textContent())!)
  await secondScreen.getByRole('button', { name: 'Raum suchen' }).click()
  await secondScreen.getByRole('button', { name: 'Zuschauen' }).click()
  await addTestRound(anna, 30)
  await addTestRound(anna, 40)

  await startEvening(anna)
  for (const page of [anna, ben, screen, secondScreen]) {
    await expect(page.getByText('Runde 1 von 2', { exact: true })).toBeVisible()
  }
  await connectionOfScreen.cut()
  await ben.getByRole('button', { name: 'Buzzer' }).click()
  await expect(secondScreen.getByRole('region', { name: 'Als Nächstes' })).toContainText(
    'Runde 2 von 2',
  )
  connectionOfScreen.restore()

  for (const page of [screen, secondScreen]) {
    await expect(page.getByRole('region', { name: 'Als Nächstes' })).toContainText('Runde 2 von 2')
    await expect(scoreboardOf(page)).toHaveText(/Rot\s*0.*Blau\s*30/)
  }
  await anna.getByRole('button', { name: 'Annehmen' }).click()
  await expect(readyLampsOn(screen)).toHaveCount(1, AFTER_THE_STANDINGS)
  await ben.getByRole('button', { name: 'Annehmen' }).click()
  for (const page of [screen, secondScreen]) {
    await expect(page.getByText('Runde 2 von 2', { exact: true })).toBeVisible()
  }
  await anna.getByRole('button', { name: 'Buzzer' }).click()
  for (const page of [anna, ben, screen, secondScreen]) {
    await expect(page.getByRole('heading', { name: 'Rot gewinnt' })).toBeVisible()
    await expect(scoreboardOf(page)).toHaveText(/Rot\s*40.*Blau\s*30/)
  }
})

test('a spectator view opened on a 360 × 640 phone does not scroll sideways', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  const screen = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await watch(screen, anna)
  await expect(playersIn(screen, 'Blau')).toHaveText(['Ben'])
  await expectNoHorizontalScrolling(screen)

  await addTestRound(anna, 30)
  await startEvening(anna)
  await expect(screen.getByText('Runde 1 von 1', { exact: true })).toBeVisible()
  await expectNoHorizontalScrolling(screen)

  await ben.getByRole('button', { name: 'Buzzer' }).click()
  await expect(screen.getByRole('heading', { name: 'Blau gewinnt' })).toBeVisible()
  await expectNoHorizontalScrolling(screen)
})

test('the win lets confetti rain over the whole television and puts the winner under a spotlight, a screen without animations keeps only the spotlight, and a reload brings no confetti back', async ({
  browser,
}) => {
  // Takes over 20 seconds on a usual runner, so a slow one needs more than the usual 30.
  test.setTimeout(60_000)
  const anna = await phone(browser)
  const ben = await phone(browser)
  const screen = await (await device(browser, TELEVISION)).newPage()
  const stillScreen = await (
    await device(browser, { ...TELEVISION, reducedMotion: 'reduce' })
  ).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await watch(screen, anna)
  await watch(stillScreen, anna)
  await addTestRound(anna, 30)
  await startEvening(anna)
  await expect(screen.getByText('Runde 1 von 1', { exact: true })).toBeVisible()

  await ben.getByRole('button', { name: 'Buzzer' }).click()

  // Without animations Ben has the trophy at once, otherwise the host brings it first.
  const trophyOf = (page: Page) => figureIn(page, 'Blau', 'Ben').getByTestId('trophy')
  await expect(screen.getByTestId('farewell')).toContainText('Der Pokal für Blau!')
  await expect(trophyOf(screen)).toHaveCount(0)
  await expect(trophyOf(stillScreen)).toBeVisible()
  const confetti = screen.getByTestId('confetti')
  await expect(confetti).toBeVisible()
  expect(await confetti.boundingBox()).toEqual({ x: 0, y: 0, width: 1920, height: 1080 })
  await expect(confetti.getByTestId('confetti-piece').first()).toHaveCSS(
    'animation-name',
    'confetti-fall',
  )
  for (const page of [screen, stillScreen]) {
    const blau = scoreboardOf(page).getByRole('group', { name: 'Blau 30' })
    await expect(blau.getByTestId('winner-spotlight')).toBeVisible()
    await expect(blau.getByTestId('lit-panel')).toBeVisible()
    await expect(blau.getByRole('img', { name: 'Pokal' })).toBeVisible()
  }
  await expect(stillScreen.getByTestId('confetti')).toBeHidden()
  await expect(trophyOf(screen)).toBeVisible()
  await expect(confetti).toHaveCount(0, { timeout: 9_000 })

  await screen.reload()

  await expect(trophyOf(screen)).toBeVisible()

  await expect(screen.getByRole('heading', { name: 'Blau gewinnt' })).toBeVisible()
  await expect(
    scoreboardOf(screen).getByRole('group', { name: 'Blau 30' }).getByTestId('winner-spotlight'),
  ).toBeVisible()
  await expect(screen.getByTestId('confetti')).toHaveCount(0)
})

test('after a buzzer of the test round the figures of the scoring team rejoice on the television and the phones while the others look sad, all look normal again a moment later, a reloaded television shows no face, and a tie on the result lets both teams rejoice for good', async ({
  browser,
}) => {
  // Several devices play, so a slow runner needs more than the usual 30 seconds.
  test.setTimeout(60_000)
  const anna = await phone(browser)
  const ben = await phone(browser)
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await watch(screen, anna)
  await addTestRound(anna, 30)
  await addTestRound(anna, 30)
  await startEvening(anna)
  await expect(screen.getByText('Runde 1 von 2', { exact: true })).toBeVisible()
  await expect(figureIn(screen, 'Blau', 'Ben')).toHaveAttribute('data-mood', 'idle')

  await ben.getByRole('button', { name: 'Buzzer' }).click()

  await expect(figureIn(screen, 'Blau', 'Ben')).toHaveAttribute('data-mood', 'happy')
  await expect(figureIn(screen, 'Rot', 'Anna')).toHaveAttribute('data-mood', 'sad')
  await expect(figureIn(ben, 'Blau', 'Ben')).toHaveAttribute('data-mood', 'happy')
  await expect(figureIn(anna, 'Rot', 'Anna')).toHaveAttribute('data-mood', 'sad')

  await screen.reload()

  await expect(figureIn(screen, 'Rot', 'Anna')).toBeVisible()
  expect(await figureIn(screen, 'Rot', 'Anna').getAttribute('data-mood')).toBe('idle')
  expect(await figureIn(screen, 'Blau', 'Ben').getAttribute('data-mood')).toBe('idle')
  await expect(figureIn(ben, 'Blau', 'Ben')).toHaveAttribute('data-mood', 'idle')
  await expect(figureIn(anna, 'Rot', 'Anna')).toHaveAttribute('data-mood', 'idle')

  await anna.getByRole('button', { name: 'Nächste Runde starten' }).click()
  await expect(screen.getByText('Runde 2 von 2', { exact: true })).toBeVisible()
  await anna.getByRole('button', { name: 'Buzzer' }).click()
  await expect(screen.getByRole('heading', { name: 'Unentschieden' })).toBeVisible()

  await screen.reload()

  await expect(screen.getByRole('heading', { name: 'Unentschieden' })).toBeVisible()
  await expect(figureIn(screen, 'Rot', 'Anna')).toHaveAttribute('data-mood', 'happy')
  await expect(figureIn(screen, 'Blau', 'Ben')).toHaveAttribute('data-mood', 'happy')
})

test('a television asks after opening to switch the sound on, sounds the show moments live after one click, and the phones play no show sounds', async ({
  browser,
}) => {
  const anna = await (await withFakeAudio(await device(browser), { startsRunning: true })).newPage()
  const ben = await (await withFakeAudio(await device(browser), { startsRunning: true })).newPage()
  const screen = await (await withFakeAudio(await device(browser, TELEVISION))).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await watch(screen, anna)
  await addTestRound(anna, 30)

  await expect(playersIn(screen, 'Blau')).toHaveText(['Ben'])
  await expect(soundUnlockBandOf(screen)).toBeVisible()
  await screen.getByRole('main', { name: 'Zuschaueransicht' }).click()
  await expect(soundUnlockBandOf(screen)).toBeHidden()

  await startEvening(anna)
  await expect.poll(() => soundsPlayedBy(screen)).toEqual(['roundStart'])
  await ben.getByRole('button', { name: 'Buzzer' }).click()
  await expect(screen.getByRole('heading', { name: 'Blau gewinnt' })).toBeVisible()
  await expect.poll(() => soundsPlayedBy(screen)).toEqual(['roundStart', 'buzzer', 'fanfare'])
  for (const player of [anna, ben]) {
    await expect(player.getByRole('heading', { name: 'Blau gewinnt' })).toBeVisible()
  }
  // Only the title music that the phone that opened the room played in the lobby.
  expect(await soundsPlayedBy(anna)).toEqual(['music'])
  expect(await soundsPlayedBy(ben)).toEqual([])
})

test('two televisions each sound a buzzer, and a television that missed a buzzer while its connection was lost does not play it afterwards', async ({
  browser,
}) => {
  // Several devices play, so a slow runner needs more than the usual 30 seconds.
  test.setTimeout(60_000)
  const anna = await phone(browser)
  const ben = await phone(browser)
  const screen = await (
    await withFakeAudio(await device(browser, TELEVISION), { startsRunning: true })
  ).newPage()
  const secondScreen = await (
    await withFakeAudio(await device(browser, TELEVISION), { startsRunning: true })
  ).newPage()
  const connectionOfScreen = await connectionSwitchOf(screen)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await watch(screen, anna)
  await watch(secondScreen, anna)
  await addTestRound(anna, 30)
  await addTestRound(anna, 40)
  await startEvening(anna)
  for (const page of [screen, secondScreen]) {
    await expect.poll(() => soundsPlayedBy(page)).toEqual(['roundStart'])
  }

  await connectionOfScreen.cut()
  await ben.getByRole('button', { name: 'Buzzer' }).click()
  await expect.poll(() => soundsPlayedBy(secondScreen)).toEqual(['roundStart', 'buzzer', 'points'])
  connectionOfScreen.restore()
  await expect(screen.getByRole('region', { name: 'Als Nächstes' })).toContainText('Runde 2 von 2')
  await expect(scoreboardOf(screen)).toHaveText(/Rot\s*0.*Blau\s*30/)
  expect(await soundsPlayedBy(screen)).toEqual(['roundStart'])

  await anna.getByRole('button', { name: 'Annehmen' }).click()
  await ben.getByRole('button', { name: 'Annehmen' }).click()
  await expect(screen.getByText('Runde 2 von 2', { exact: true })).toBeVisible()
  await anna.getByRole('button', { name: 'Buzzer' }).click()
  await expect
    .poll(() => soundsPlayedBy(screen))
    .toEqual(['roundStart', 'roundStart', 'buzzer', 'fanfare'])
  await expect
    .poll(() => soundsPlayedBy(secondScreen))
    .toEqual(['roundStart', 'buzzer', 'points', 'roundStart', 'buzzer', 'fanfare'])
})

test('a television that played the fanfare shows the result again after a reload without playing it again', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  const screen = await (
    await withFakeAudio(await device(browser, TELEVISION), { startsRunning: true })
  ).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await watch(screen, anna)
  await addTestRound(anna, 30)
  await startEvening(anna)
  await ben.getByRole('button', { name: 'Buzzer' }).click()
  await expect.poll(async () => (await soundsPlayedBy(screen)).at(-1)).toEqual('fanfare')

  await screen.reload()

  await expect(screen.getByRole('heading', { name: 'Blau gewinnt' })).toBeVisible()
  await expect(scoreboardOf(screen)).toHaveText(/Rot\s*0.*Blau\s*30/)
  expect(await soundsPlayedBy(screen)).toEqual([])
})

test('a television muted with the speaker switch stays muted after a reload without asking for a click, and the switch changes nothing in the game', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  const screen = await (await withFakeAudio(await device(browser, TELEVISION))).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await watch(screen, anna)
  const code = await roomCode(anna).textContent()
  await addTestRound(anna, 30)
  await startEvening(anna)
  await expect(screen.getByText('Runde 1 von 1', { exact: true })).toBeVisible()
  const sentByScreen: unknown[] = []
  screen.on('websocket', (socket) => {
    if (socket.url().endsWith('/ws')) {
      socket.on('framesent', (frame) => sentByScreen.push(JSON.parse(frame.payload as string)))
    }
  })

  await screen.getByRole('main', { name: 'Zuschaueransicht' }).click()
  await expect(soundUnlockBandOf(screen)).toBeHidden()
  await screen.getByRole('button', { name: 'Ton stumm schalten' }).click()
  await screen.reload()

  await expect(screen.getByRole('button', { name: 'Ton einschalten' })).toBeVisible()
  await expect(screen.getByText('Runde 1 von 1', { exact: true })).toBeVisible()
  await expect(soundUnlockBandOf(screen)).toBeHidden()
  await screen.getByRole('button', { name: 'Ton einschalten' }).click()
  await expect(screen.getByRole('button', { name: 'Ton stumm schalten' })).toBeVisible()
  // Clock syncs go out by themselves and change nothing in the game.
  expect(
    sentByScreen.filter((message) => (message as { type: string }).type !== 'syncClock'),
  ).toEqual([{ type: 'watchRoom', code }])
  for (const page of [anna, ben, screen]) {
    await expect(page.getByText('Runde 1 von 1', { exact: true })).toBeVisible()
    await expect(scoreboardOf(page)).toHaveText(/Rot\s*0.*Blau\s*0/)
    await expect(page.getByRole('timer', { name: 'Restzeit' })).toBeVisible()
    await expect(page.getByText('Das Spiel ist angehalten.')).toBeHidden()
  }
})

test('a click on the speaker switch while the television asks for sound switches the sound on and leaves it on', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  const screen = await (await withFakeAudio(await device(browser, TELEVISION))).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await watch(screen, anna)
  await addTestRound(anna, 30)
  await startEvening(anna)
  await expect(screen.getByText('Runde 1 von 1', { exact: true })).toBeVisible()
  await expect(soundUnlockBandOf(screen)).toBeVisible()

  await screen.getByRole('button', { name: 'Ton stumm schalten' }).click()

  await expect(soundUnlockBandOf(screen)).toBeHidden()
  await expect(screen.getByRole('button', { name: 'Ton stumm schalten' })).toBeVisible()
  await ben.getByRole('button', { name: 'Buzzer' }).click()
  await expect.poll(async () => (await soundsPlayedBy(screen)).at(-1)).toEqual('fanfare')
  expect(await soundsPlayedBy(screen)).toContain('buzzer')
})

test('a television whose browser allows sound without a touch does not ask for one and sounds the buzzer', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  const screen = await (
    await withFakeAudio(await device(browser, TELEVISION), { startsRunning: true })
  ).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await watch(screen, anna)
  await addTestRound(anna, 30)

  await expect(playersIn(screen, 'Blau')).toHaveText(['Ben'])
  await expect(soundUnlockBandOf(screen)).toBeHidden()
  await startEvening(anna)
  await expect(screen.getByText('Runde 1 von 1', { exact: true })).toBeVisible()
  await ben.getByRole('button', { name: 'Buzzer' }).click()
  await expect.poll(() => soundsPlayedBy(screen)).toContain('buzzer')
})

test('the request to switch the sound on and the speaker switch cover nothing of a round on a television or a 360 × 640 phone', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  const screen = await (await withFakeAudio(await device(browser, TELEVISION))).newPage()
  const phoneScreen = await (await withFakeAudio(await device(browser))).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await watch(screen, anna)
  await watch(phoneScreen, anna)
  await addTestRound(anna, 30)
  await startEvening(anna)

  for (const page of [screen, phoneScreen]) {
    await expect(page.getByText('Runde 1 von 1', { exact: true })).toBeVisible()
    // The camera still moves closer when the round appears, so the positions are not final yet.
    await settled(page)
    // The phone page scrolls: the band and the switch stay at the bottom of the screen, and the
    // page keeps room below the round for them, so nothing lies under them at either end.
    for (const scrolled of ['oben', 'unten']) {
      await page.evaluate(
        (down) => window.scrollTo(0, down ? document.body.scrollHeight : 0),
        scrolled === 'unten',
      )
      await expectNoSoundControlOverRound(page, scrolled)
    }
  }
})

async function expectNoSoundControlOverRound(page: Page, scrolled: string) {
  const sounds = {
    'Bitte um Ton': soundUnlockBandOf(page),
    Lautsprecherschalter: page.getByRole('button', { name: 'Ton stumm schalten' }),
  }
  const rounds = {
    Punktestand: scoreboardOf(page),
    Rundenkopf: page.getByText('Runde 1 von 1', { exact: true }),
    Rundenansicht: page.getByText('Wer buzzert zuerst?'),
    'Am Zug': page.getByText('Am Zug: alle'),
    Restzeit: page.getByRole('timer', { name: 'Restzeit' }),
  }
  const width = page.viewportSize()!.width
  for (const [soundName, sound] of Object.entries(sounds)) {
    const box = (await sound.boundingBox())!
    for (const [roundName, round] of Object.entries(rounds)) {
      const roundBox = (await round.boundingBox())!
      expect(
        overlap(box, roundBox),
        `${soundName} ${JSON.stringify(box)} covers ${roundName} ${JSON.stringify(roundBox)} at ${width} px, scrolled ${scrolled}`,
      ).toBe(false)
    }
  }
}

const TEAM_PLATES = { Rot: 'rgb(200, 30, 52)', Blau: 'rgb(21, 101, 184)' }

async function expectTeamPlatesUnderTheFigures(
  screen: Page,
  points: Record<'Rot' | 'Blau', number>,
) {
  for (const team of ['Rot', 'Blau'] as const) {
    const podium = screen.getByRole('region', { name: `Team ${team}` })
    const desk = podium.getByTestId('podium-desk')
    await expect(desk).toHaveCSS('background-color', TEAM_PLATES[team])
    await expect(desk).toContainText(team)
    // During a round seen from close by the score hangs on a sign above the team.
    await expect(screen.getByRole('group', { name: `${team} ${points[team]}` })).toBeVisible()
    const deskTop = (await desk.boundingBox())!.y
    for (const figure of await podium.getByRole('img').all()) {
      const { y, height } = (await figure.boundingBox())!
      expect(y + height).toBeLessThanOrEqual(deskTop)
    }
  }
}

test('the television stands a plate in the team colour with team name and score under the figures of each team in a round and the result, and in the pause at the desks below the next game', async ({
  browser,
}) => {
  // Several devices play, so a slow runner needs more than the usual 30 seconds.
  test.setTimeout(60_000)
  // The standings between the two games add six seconds to the evening.
  test.slow()
  const anna = await phone(browser)
  const ben = await phone(browser)
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await watch(screen, anna)
  await addTestRound(anna, 30)
  await addTestRound(anna, 30)
  await startEvening(anna)

  await expect(screen.getByText('Runde 1 von 2', { exact: true })).toBeVisible()
  await expectTeamPlatesUnderTheFigures(screen, { Rot: 0, Blau: 0 })

  await ben.getByRole('button', { name: 'Buzzer' }).click()
  await expect(screen.getByRole('region', { name: 'Als Nächstes' })).toBeVisible()
  // Below the card of the next game the teams stand at their desks, their scores on the front.
  for (const [team, points] of [
    ['Rot', 0],
    ['Blau', 30],
  ] as const) {
    const desk = screen.getByRole('region', { name: `Team ${team}`, exact: true })
    await expect(desk.getByTestId('podium-score')).toContainText(`${points}`)
    await expect(desk.getByTestId('done-lamp')).toHaveAttribute(
      'data-done',
      'false',
      AFTER_THE_STANDINGS,
    )
  }
  await expect(screen.getByTestId('look-backdrop')).toHaveAttribute('data-shot', 'game')

  await anna.getByRole('button', { name: 'Nächste Runde starten' }).click()
  await expect(screen.getByText('Runde 2 von 2', { exact: true })).toBeVisible()
  await anna.getByRole('button', { name: 'Buzzer' }).click()
  await expect(screen.getByRole('heading', { name: 'Unentschieden' })).toBeVisible()
  await expectTeamPlatesUnderTheFigures(screen, { Rot: 30, Blau: 30 })
})

const SPOTLIT_GOLD = 'rgb(255, 210, 63)'

test('the television lets the name of Anna, who stands at the front of the survey board for team red, stand out on gold, and never those of her teammates', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const carla = await phone(browser)
  const ben = await phone(browser)
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(carla, anna)
  await joinRoom(carla, 'Carla', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Rot')).toHaveText(['Anna', 'Carla'])
  await watch(screen, anna)
  await addSurveyBoard(anna, { questions: 1, boardSize: 3, stealEnabled: false })
  await startEvening(anna)
  await showOnPhonesToo(anna)
  await expect(anna.getByText('Vorne: Anna (Rot) gegen Ben (Blau)')).toBeVisible()

  const nameOf = (nickname: string) =>
    playersIn(screen, 'Rot').filter({ hasText: new RegExp(`^${nickname}$`) })
  await expect(nameOf('Anna')).toHaveCSS('background-color', SPOTLIT_GOLD)
  await expect(nameOf('Carla')).not.toHaveCSS('background-color', SPOTLIT_GOLD)
})

const GOLD = 'rgb(255, 210, 63)'

test('the wall of a 1920 × 1080 television shows the second of five rounds and in its middle the survey board, and beside the wall the room code on a gold plate', async ({
  browser,
}) => {
  test.setTimeout(90_000)
  const anna = await phone(browser)
  const ben = await phone(browser)
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await watch(screen, anna)
  const code = (await roomCode(anna).textContent())!
  await addTestRound(anna, 30)
  await addSurveyBoard(anna, { questions: 1, boardSize: 3, stealEnabled: false })
  for (let round = 3; round <= 5; round++) {
    await addTestRound(anna, 30)
  }
  await startEvening(anna)
  await ben.getByRole('button', { name: 'Buzzer' }).click()
  await startRoundAndWatchBand(
    () => anna.getByRole('button', { name: 'Nächste Runde starten' }).click(),
    { number: 2, count: 5 },
    { Fernseher: screen },
  )

  const bar = screen.getByTestId('broadcast-bar')
  const head = screen.getByTestId('round-head')
  const round = head.getByText('Runde 2 von 5', { exact: true })
  const roundType = head.getByText('Umfragebrett', { exact: true })
  await expect(round).toBeVisible()
  await expect(roundType).toBeVisible()
  const roundBox = (await round.boundingBox())!
  const roundTypeBox = (await roundType.boundingBox())!
  expect(roundBox.x + roundBox.width).toBeLessThanOrEqual(roundTypeBox.x)
  expect(Math.abs(roundTypeBox.x + roundTypeBox.width / 2 - 960)).toBeLessThanOrEqual(40)
  const plate = bar.getByRole('region', { name: 'Raum-Code' })
  await expect(plate).toContainText(code)
  const codeBox = (await plate.boundingBox())!
  expect(codeBox.x).toBeGreaterThan(roundTypeBox.x + roundTypeBox.width)
  expect(codeBox.x + codeBox.width).toBeGreaterThan(1920 - 80)
  await expect(plate).toHaveCSS('background-color', GOLD)
  await expectAllInViewWithoutScrolling(screen, 'Punktestand', 'Runde', 'Raum-Code')
  await expectTextContrastOfAtLeast4_5(screen)
})

test('the head bar of a 1920 × 1080 television with twelve players, eight of them in team red, covers no figure, no team plate and nothing of the round, and nothing needs scrolling', async ({
  browser,
}) => {
  test.setTimeout(90_000)
  const { anna } = await twelvePlayersEightOfThemInRed(browser)
  const screen = await (await device(browser, TELEVISION)).newPage()
  await watch(screen, anna)
  await addTestRound(anna, 30)

  await startRoundAndWatchBand(
    () => startEvening(anna),
    { number: 1, count: 1 },
    { Fernseher: screen },
  )

  const bar = screen.getByTestId('broadcast-bar')
  await expect(
    screen.getByTestId('round-head').getByText('Runde 1 von 1', { exact: true }),
  ).toBeVisible()
  // The logo and the room code hang beside the wall; the space between them is free.
  const pieces = [
    bar.getByRole('img', { name: 'FriendsDuel' }),
    bar.getByRole('region', { name: 'Raum-Code' }),
  ]
  const covered = [
    ...(await scoreboardOf(screen).getByRole('img').all()),
    ...(await screen.getByTestId('podium-desk').all()),
    screen.getByTestId('round-view'),
  ]
  for (const piece of pieces) {
    const box = (await piece.boundingBox())!
    for (const other of covered) {
      expect(overlap(box, (await other.boundingBox())!)).toBe(false)
    }
  }
  await expectAllInViewWithoutScrolling(screen, 'Team Rot', 'Team Blau', 'Runde', 'Raum-Code')
})

const CODE_PLATE = 'rgb(244, 240, 255)'

test('the lobby on a 1920 × 1080 television stands each character of the room code on a plate of its own below the steps to join, which screen readers read as one word, with every text in 4.5 to 1 contrast', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  const code = (await roomCode(anna).textContent())!

  await watch(screen, anna)

  const invitation = screen.getByRole('region', { name: 'Einladung' })
  const plates = invitation.getByTestId('code-plate')
  await expect(plates).toHaveText([...code])
  const steps = invitation.getByRole('list', { name: 'So geht’s' })
  await expect(steps.getByRole('listitem')).toHaveText([
    /Handy zücken$/,
    /QR-Code scannen$/,
    /Team wählen$/,
  ])
  const stepsBox = (await steps.boundingBox())!
  const plateBoxes = []
  for (const plate of await plates.all()) {
    await expect(plate).toHaveCSS('background-color', CODE_PLATE)
    plateBoxes.push((await plate.boundingBox())!)
  }
  for (const [place, plateBox] of plateBoxes.entries()) {
    expect(plateBox.y).toBeGreaterThanOrEqual(stepsBox.y + stepsBox.height)
    if (place > 0) {
      const before = plateBoxes[place - 1]
      expect(plateBox.x).toBeGreaterThan(before.x + before.width)
    }
  }
  // The snapshot quotes a code that YAML would read as something else, a number such as 45837.
  expect(await invitation.ariaSnapshot()).toMatch(new RegExp(`- paragraph: "?${code}"?\\n`))
  await expect(invitation).toContainText((await invitationLink(anna).textContent())!)
  await expectAllInViewWithoutScrolling(screen, 'Einladung', 'Team Rot', 'Team Blau')
  await expectTextContrastOfAtLeast4_5(screen)
})

test('before round 1 the players accept the card of the first game, the television shows it beside the host without a button, and only then the round begins with its band and sound', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  const screen = await (
    await withFakeAudio(await device(browser, { viewport: { width: 1600, height: 900 } }), {
      startsRunning: true,
    })
  ).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await watch(screen, anna)
  await addTestRound(anna, 30)

  await anna.getByRole('button', { name: 'Abend starten' }).click()

  for (const page of [anna, ben, screen]) {
    await expect(upcomingOn(page)).toContainText('Runde 1 von 1')
    await expect(upcomingOn(page).getByRole('heading', { name: 'Testrunde' })).toBeVisible()
    await expect(upcomingOn(page).getByRole('figure', { name: 'Beispiel' })).toBeVisible()
  }
  for (const page of [anna, ben]) {
    await expect(page.getByRole('button', { name: 'Annehmen' })).toBeVisible()
  }
  await expect(screen.getByRole('img', { name: 'Moderator' })).toBeVisible()
  await expect(screen.getByTestId('host-announcement')).toContainText('Testrunde')
  await expect(screen.getByRole('button', { name: 'Annehmen' })).toHaveCount(0)
  await expectAllInViewWithoutScrolling(screen, 'Punktestand', 'Als Nächstes', 'Raum-Code')
  await expectTextContrastOfAtLeast4_5(screen)
  expect(await soundsPlayedBy(screen)).toEqual([])

  await anna.getByRole('button', { name: 'Annehmen' }).click()
  await expect(anna.getByRole('status')).toHaveText('Angenommen. Wir warten auf die anderen.')
  await expect(anna.getByRole('button', { name: 'Annehmen' })).toHaveCount(0)
  await expect(readyLampsOn(screen)).toHaveCount(1)
  const bandPlayed = roundStartBandPlayed(
    { number: 1, count: 1 },
    { Anna: anna, Ben: ben, Fernseher: screen },
  )
  await ben.getByRole('button', { name: 'Annehmen' }).click()

  await bandPlayed
  await expect.poll(() => soundsPlayedBy(screen)).toEqual(['roundStart'])
  await expect(ben.getByRole('button', { name: 'Buzzer' })).toBeVisible()
})

test('the host speaks on the television and on no phone', async ({ browser }) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  const screen = await (await device(browser, TELEVISION)).newPage()
  const spoken: string[] = []
  const spokenOnAPhone: string[] = []
  screen.on('response', (response) => {
    const line = /\/sounds\/host\/(.+)\.mp3$/.exec(response.url())
    if (line && response.ok()) spoken.push(line[1])
  })
  anna.on('request', (request) => {
    if (request.url().includes('/sounds/host/')) spokenOnAPhone.push(request.url())
  })
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await watch(screen, anna)
  await screen.getByRole('main', { name: 'Zuschaueransicht' }).click()
  await addTestRound(anna, 30)
  await startEvening(anna)
  await ben.getByRole('button', { name: 'Buzzer' }).click()

  await expect(screen.getByRole('heading', { name: 'Blau gewinnt' })).toBeVisible()
  await expect.poll(() => spoken).toContain('farewell-blue')
  expect(spokenOnAPhone).toEqual([])
})
