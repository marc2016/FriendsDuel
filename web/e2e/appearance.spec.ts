import {
  expect,
  test,
  type Browser,
  type BrowserContext,
  type Locator,
  type Page,
} from '@playwright/test'
import {
  addSurveyBoard,
  addTestRound,
  chooseLook,
  figureIn,
  finishFigure,
  followInvitation,
  joinRoom,
  openFigureDialog,
  openRoom,
  openSettings,
  playersIn,
  roomCode,
  roundStartBandOf,
  scoreboardOf,
} from './lobby'
import {
  expectNoHorizontalScrolling,
  expectTextContrastOfAtLeast4_5,
  overlap,
  renderedFontsOf,
} from './helpers'

const DEEP_BLUE_STAGE = 'rgb(11, 18, 64)'
const TEAM_RED = 'rgb(255, 77, 77)'
const TEAM_BLUE = 'rgb(77, 195, 255)'
const TEAM_RED_SOFT = 'rgb(255, 138, 138)'
const TEAM_BLUE_SOFT = 'rgb(143, 214, 255)'
const GOLD = 'rgb(242, 205, 107)'
const INK = 'rgb(5, 6, 15)'
const GOLD_FRAME_TOP = 'rgb(246, 221, 142)'
const QUIET_FRAME_TOP = 'rgb(94, 116, 214)'
const PANEL = 'rgb(10, 16, 51)'
const QUIET_PANEL = 'rgb(16, 26, 74)'
const SHOW_NUMBER = 'rgb(246, 212, 122)'
const GOLD_FIELD = 'rgb(243, 210, 122)'
const ON_GOLD = 'rgb(42, 24, 0)'
const CHROME_TILE = 'rgb(29, 42, 140)'
const CHROME_EDGE = 'rgb(138, 154, 224)'
const RED_GLASS = 'rgb(42, 7, 12)'
const BLUE_GLASS = 'rgb(6, 26, 51)'

const PIXEL_NIGHT = 'rgb(11, 6, 32)'
const PIXEL_TEAM_RED = 'rgb(255, 59, 79)'
const PIXEL_TEAM_BLUE = 'rgb(47, 168, 255)'
const PIXEL_GOLD = 'rgb(255, 210, 63)'
const PIXEL_CARD = 'rgb(27, 18, 64)'
const PIXEL_FRAME_TOP = 'rgb(169, 156, 255)'
const PIXEL_FRAME_BOTTOM = 'rgb(42, 29, 94)'
const PIXEL_QUIET_FRAME_TOP = 'rgb(111, 134, 255)'

const openDevices: BrowserContext[] = []

// Outside the start page and the site admin area, these checks hold for Primetime, which a room
// has once its admin chose it; rooms start in Pixel.
async function openRoomInPrimetime(page: Page, nickname: string, team: 'Rot' | 'Blau') {
  await openRoom(page, nickname, team)
  await chooseLook(page, 'Primetime')
}

test.afterEach(async () => {
  for (const device of openDevices.splice(0)) {
    await device.close()
  }
})

async function seatAnnaAndBen(anna: Page, browser: Browser) {
  const deviceOfBen = await browser.newContext()
  openDevices.push(deviceOfBen)
  const ben = await deviceOfBen.newPage()
  await openRoomInPrimetime(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
}

async function startEveningOfAnnaAndBen(anna: Page, browser: Browser, roundPoints: number[]) {
  await seatAnnaAndBen(anna, browser)
  for (const points of roundPoints) {
    await addTestRound(anna, points)
  }
  await anna.getByRole('button', { name: 'Abend starten' }).click()
}

async function seatTeamOfEleven(anna: Page, browser: Browser) {
  const teammates: Page[] = []
  for (let place = 1; place <= 10; place++) {
    const device = await browser.newContext()
    openDevices.push(device)
    const teammate = await device.newPage()
    await followInvitation(teammate, anna)
    await joinRoom(teammate, place === 1 ? 'Maximilian-Alexander' : `Kandidat ${place}`, 'Rot')
    teammates.push(teammate)
  }
  await expect(playersIn(anna, 'Rot')).toHaveCount(11)
  return teammates
}

function escapeRegExp(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

async function expectToGlowInItsOwnColour(text: Locator) {
  const { color, textShadow } = await text.evaluate((element) => {
    const style = getComputedStyle(element)
    return { color: style.color, textShadow: style.textShadow }
  })
  expect(textShadow).toMatch(new RegExp(`^${escapeRegExp(color)} 0px 0px`))
}

async function expectDrawnInTheShowTypeface(text: Locator) {
  await expect(text).toBeVisible()
  expect(await renderedFontsOf(text)).toEqual([expect.stringMatching(/^Saira Condensed/)])
}

test('start page is a night sky stage in Pixel that fits a 360 × 640 phone with readable text', async ({
  page,
}) => {
  await page.goto('/')

  await expect(page.locator('body')).toHaveCSS('background-color', PIXEL_NIGHT)
  await expect(page.getByText('Rot', { exact: true })).toHaveCSS('border-top-color', PIXEL_TEAM_RED)
  await expect(page.getByText('Blau', { exact: true })).toHaveCSS(
    'border-top-color',
    PIXEL_TEAM_BLUE,
  )
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)

  await page.getByRole('radio', { name: 'Rot' }).check()
  await page.getByRole('button', { name: 'Raum eröffnen' }).click()
  await expect(page.getByRole('alert')).toBeVisible()
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)
})

test('the text of the start page is drawn in the Pixelify Sans pixel typeface', async ({
  page,
}) => {
  await page.goto('/')

  const tagline = page.getByText('Zwei Teams, ein Abend, ein Sieger.')
  await expect(tagline).toBeVisible()
  expect(await renderedFontsOf(tagline)).toEqual([expect.stringMatching(/^Pixelify Sans/)])
})

test('the main action on the start page is a gold block', async ({ page }) => {
  await page.goto('/')

  const openRoomButton = page.getByRole('button', { name: 'Raum eröffnen' })
  await expect(openRoomButton).toHaveCSS('background-color', PIXEL_GOLD)
  await expect(openRoomButton).toHaveCSS('border-top-left-radius', '0px')
})

test('buttons on the stage are pixel blocks with a light edge at the top and a dark one at the bottom, buttons of the site admin page are not', async ({
  page,
  browser,
}) => {
  const deviceOfSiteAdmin = await browser.newContext()
  openDevices.push(deviceOfSiteAdmin)
  const siteAdmin = await deviceOfSiteAdmin.newPage()
  await page.goto('/')
  await siteAdmin.goto('/admin')

  const mainAction = page.getByRole('button', { name: 'Raum eröffnen' })
  await expect(mainAction).toHaveCSS('border-top-width', '4px')
  await expect(mainAction).toHaveCSS('border-top-color', PIXEL_FRAME_TOP)
  await expect(mainAction).toHaveCSS('border-bottom-color', PIXEL_FRAME_BOTTOM)
  const otherAction = page.getByRole('button', { name: 'Raum suchen' })
  await expect(otherAction).toHaveCSS('border-top-width', '4px')
  await expect(otherAction).toHaveCSS('border-top-color', PIXEL_QUIET_FRAME_TOP)
  await expect(siteAdmin.getByRole('button', { name: 'Anmelden' })).toHaveCSS(
    'border-top-width',
    '0px',
  )
})

test('the crest heading the start page shows its VS medal and its FRIENDSDUEL banner', async ({
  page,
}) => {
  await page.goto('/')

  const crest = page
    .getByRole('heading', { name: 'FriendsDuel' })
    .getByRole('img', { name: 'FriendsDuel' })
  await expect(crest.getByTestId('crest-medal')).toBeVisible()
  await expect(crest.getByTestId('crest-banner')).toBeVisible()
})

test('the logo on start page and lobby floats while animations are on and stands still while they are off', async ({
  page,
  browser,
}) => {
  const deviceWithoutAnimations = await browser.newContext({ reducedMotion: 'reduce' })
  openDevices.push(deviceWithoutAnimations)
  const withoutAnimations = await deviceWithoutAnimations.newPage()
  const logoOn = (onPage: Page) => onPage.getByRole('img', { name: 'FriendsDuel' })

  await page.goto('/')
  await withoutAnimations.goto('/')
  await expect(logoOn(page)).toHaveCSS('animation-name', 'logo-float')
  await expect(logoOn(withoutAnimations)).toHaveCSS('animation-name', 'none')

  await openRoomInPrimetime(page, 'Anna', 'Rot')
  await openRoomInPrimetime(withoutAnimations, 'Ben', 'Blau')
  await expect(roomCode(page)).toBeVisible()
  await expect(roomCode(withoutAnimations)).toBeVisible()
  await expect(logoOn(page)).toHaveCSS('animation-name', 'logo-float')
  await expect(logoOn(withoutAnimations)).toHaveCSS('animation-name', 'none')
})

test('a player joining jumps onto the podium of the team and onto the spectator view while animations are on and simply stands there while they are off', async ({
  page,
  browser,
}) => {
  const deviceWithoutAnimations = await browser.newContext({ reducedMotion: 'reduce' })
  const deviceOfCleo = await browser.newContext()
  const screenDevice = await browser.newContext()
  const screenDeviceWithoutAnimations = await browser.newContext({ reducedMotion: 'reduce' })
  openDevices.push(
    deviceWithoutAnimations,
    deviceOfCleo,
    screenDevice,
    screenDeviceWithoutAnimations,
  )
  const withoutAnimations = await deviceWithoutAnimations.newPage()
  const cleo = await deviceOfCleo.newPage()
  const screen = await screenDevice.newPage()
  const screenWithoutAnimations = await screenDeviceWithoutAnimations.newPage()
  await openRoomInPrimetime(page, 'Anna', 'Rot')
  await followInvitation(withoutAnimations, page)
  await joinRoom(withoutAnimations, 'Ben', 'Blau')
  await expect(playersIn(page, 'Blau')).toHaveText(['Ben'])
  for (const onScreen of [screen, screenWithoutAnimations]) {
    await followInvitation(onScreen, page)
    await onScreen.getByRole('button', { name: 'Zuschauen' }).click()
    await expect(onScreen.getByRole('main', { name: 'Zuschaueransicht' })).toBeVisible()
  }

  await followInvitation(cleo, page)
  await joinRoom(cleo, 'Cleo', 'Rot')

  const motionOfCleoOn = (onPage: Page) =>
    figureIn(onPage, 'Rot', 'Cleo').getByTestId('avatar-motion')
  await expect(motionOfCleoOn(page)).toHaveCSS('animation-name', 'avatar-jump')
  await expect(motionOfCleoOn(screen)).toHaveCSS('animation-name', 'avatar-jump')
  await expect(motionOfCleoOn(withoutAnimations)).toHaveCSS('animation-name', 'none')
  await expect(motionOfCleoOn(screenWithoutAnimations)).toHaveCSS('animation-name', 'none')
  await expect(playersIn(withoutAnimations, 'Rot')).toHaveText(['Anna', 'Cleo'])
  await expect(figureIn(withoutAnimations, 'Rot', 'Anna').getByTestId('avatar-motion')).toHaveCSS(
    'animation-name',
    'none',
  )
})

test('on a device without animations a joining figure neither jumps nor bobs, and the figures of its team still rejoice when the team scores', async ({
  page,
  browser,
}) => {
  const deviceOfBen = await browser.newContext()
  const deviceWithoutAnimations = await browser.newContext({ reducedMotion: 'reduce' })
  openDevices.push(deviceOfBen, deviceWithoutAnimations)
  const ben = await deviceOfBen.newPage()
  const cleo = await deviceWithoutAnimations.newPage()
  await openRoomInPrimetime(page, 'Anna', 'Rot')
  await followInvitation(ben, page)
  await joinRoom(ben, 'Ben', 'Blau')
  await addTestRound(page, 30)
  await followInvitation(cleo, page)

  await joinRoom(cleo, 'Cleo', 'Rot')

  for (const nickname of ['Anna', 'Cleo']) {
    await expect(figureIn(cleo, 'Rot', nickname).getByTestId('avatar-motion')).toHaveCSS(
      'animation-name',
      'none',
    )
  }
  await page.getByRole('button', { name: 'Abend starten' }).click()
  await cleo.getByRole('button', { name: 'Buzzer' }).click()
  for (const nickname of ['Anna', 'Cleo']) {
    await expect(figureIn(cleo, 'Rot', nickname)).toHaveAttribute('data-mood', 'happy')
    await expect(figureIn(cleo, 'Rot', nickname).getByTestId('avatar-motion')).toHaveCSS(
      'animation-name',
      'none',
    )
  }
})

test('after reloading the lobby every figure already stands on its podium and bobs, none jumps', async ({
  page,
  browser,
}) => {
  const deviceOfBen = await browser.newContext()
  openDevices.push(deviceOfBen)
  const ben = await deviceOfBen.newPage()
  await openRoomInPrimetime(page, 'Anna', 'Rot')
  await followInvitation(ben, page)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(page, 'Blau')).toHaveText(['Ben'])

  await page.reload()

  await expect(playersIn(page, 'Blau')).toHaveText(['Ben'])
  for (const [team, nickname] of [
    ['Rot', 'Anna'],
    ['Blau', 'Ben'],
  ] as const) {
    await expect(figureIn(page, team, nickname).getByTestId('avatar-motion')).toHaveCSS(
      'animation-name',
      'avatar-bob',
    )
  }
})

test('lobby is a deep blue stage with glass podiums in both team colours that fits a 360 × 640 phone with readable text', async ({
  page,
}) => {
  await openRoomInPrimetime(page, 'Maximilian-Alexander', 'Blau')
  await expect(roomCode(page)).toBeVisible()

  await expect(page.locator('body')).toHaveCSS('background-color', DEEP_BLUE_STAGE)
  for (const [team, colour, glass] of [
    ['Team Rot', TEAM_RED, RED_GLASS],
    ['Team Blau', TEAM_BLUE, BLUE_GLASS],
  ]) {
    const desk = page.getByRole('region', { name: team }).getByTestId('podium-desk')
    await expect(desk).toHaveCSS('border-left-color', colour)
    await expect(desk).toHaveCSS('background-color', glass)
  }
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)
})

test('a team of eleven stands with all figures and nicknames on its podium in the lobby of a 360 × 640 phone, without horizontal scrolling and with readable text', async ({
  page,
  browser,
}) => {
  test.setTimeout(60_000)
  await openRoomInPrimetime(page, 'Anna', 'Rot')

  const [, , cleo] = await seatTeamOfEleven(page, browser)

  const podium = cleo.getByRole('region', { name: 'Team Rot' })
  await expect(podium.getByRole('img')).toHaveCount(11)
  await expect(podium.getByTestId('nickname')).toHaveCount(11)
  await expect(podium.getByTestId('nickname').first()).toHaveText('Anna')
  await expectNoHorizontalScrolling(cleo)
  await expectTextContrastOfAtLeast4_5(cleo)
})

test('the room code in the lobby is drawn in the Saira Condensed show typeface', async ({
  page,
}) => {
  await openRoomInPrimetime(page, 'Anna', 'Rot')

  await expectDrawnInTheShowTypeface(roomCode(page))
})

test('the room code in the lobby glows as a gold show number on a panel in a gold metal frame under a golden glow', async ({
  page,
}) => {
  await openRoomInPrimetime(page, 'Anna', 'Rot')

  await expect(roomCode(page)).toHaveCSS('color', SHOW_NUMBER)
  await expectToGlowInItsOwnColour(roomCode(page))
  const frame = page.getByTestId('lit-panel')
  await expect(frame.locator(roomCode(page))).toBeVisible()
  await expect(frame).toHaveCSS('border-top-color', GOLD_FRAME_TOP)
  await expect(frame).toHaveCSS('background-color', PANEL)
  await expect(frame).toHaveCSS('box-shadow', /rgba\(242, 205, 107, 0\.45\) 0px 0px 18px 0px/)
})

test('join page is a deep blue stage that fits a 360 × 640 phone with readable text, with the figure dialog open too', async ({
  page,
  browser,
}) => {
  const deviceOfAnna = await browser.newContext()
  openDevices.push(deviceOfAnna)
  const anna = await deviceOfAnna.newPage()
  await openRoomInPrimetime(anna, 'Anna', 'Rot')
  await followInvitation(page, anna)

  await expect(page.locator('body')).toHaveCSS('background-color', DEEP_BLUE_STAGE)
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)

  const dialog = await openFigureDialog(page)
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)
  await expect(dialog.getByRole('button', { name: 'Fertig' })).toBeInViewport({ ratio: 1 })
  await finishFigure(page)

  await joinRoom(page, 'A', 'Blau')
  await expect(page.getByRole('alert')).toHaveText('Der Spitzname muss 2 bis 20 Zeichen lang sein.')
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)
})

test('the title of the join page is drawn in the Saira Condensed show typeface', async ({
  page,
  browser,
}) => {
  const deviceOfAnna = await browser.newContext()
  openDevices.push(deviceOfAnna)
  const anna = await deviceOfAnna.newPage()
  await openRoomInPrimetime(anna, 'Anna', 'Rot')

  await followInvitation(page, anna)

  await expectDrawnInTheShowTypeface(page.getByRole('heading', { name: /^Raum / }))
})

test('lobby of the room admin and the settings menu with actions on other players fit a 360 × 640 phone with readable text', async ({
  page,
  browser,
}) => {
  const deviceOfBen = await browser.newContext()
  openDevices.push(deviceOfBen)
  const ben = await deviceOfBen.newPage()
  await openRoomInPrimetime(page, 'Anna', 'Rot')
  await followInvitation(ben, page)
  await joinRoom(ben, 'Maximilian-Alexander', 'Blau')

  await expect(playersIn(page, 'Blau')).toHaveText(['Maximilian-Alexander'])
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)

  const menu = await openSettings(page, 'Spieler')

  await expect(menu.getByRole('button', { name: 'Maximilian-Alexander entfernen' })).toBeVisible()
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)
  await menu.getByRole('tab', { name: 'Playlist' }).click()
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)
})

test('the settings menu during a round fits a 360 × 640 phone with readable text', async ({
  page,
  browser,
}) => {
  await startEveningOfAnnaAndBen(page, browser, [30])
  await expect(page.getByRole('button', { name: 'Buzzer' })).toBeVisible()
  // axe cannot judge text in the middle of an animation; the band of the round start leaves soon.
  await expect(roundStartBandOf(page)).toHaveCount(0)

  const menu = await openSettings(page, 'Spieler')

  await expect(menu).toContainText('Spieler lassen sich erst nach der Runde verschieben.')
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)
  await menu.getByRole('tab', { name: 'Punkte' }).click()
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)
})

test('game page shows the points in the Saira Condensed show typeface and fits a 360 × 640 phone with readable text and the buzzer of the room admin in view', async ({
  page,
  browser,
}) => {
  await startEveningOfAnnaAndBen(page, browser, [30])

  await expect(page.getByRole('button', { name: 'Buzzer' })).toBeInViewport({ ratio: 1 })

  await expectDrawnInTheShowTypeface(scoreboardOf(page).getByText('0').first())
  await expectNoHorizontalScrolling(page)
  // axe cannot judge text in the middle of an animation; the band of the round start leaves soon.
  await expect(roundStartBandOf(page)).toHaveCount(0)
  await expectTextContrastOfAtLeast4_5(page)
})

test('with eleven players in one team and one in the other the game page keeps the buzzer within a 360 × 640 phone without scrolling, with readable text', async ({
  page,
  browser,
}) => {
  test.setTimeout(60_000)
  await openRoomInPrimetime(page, 'Anna', 'Rot')
  const [, , cleo] = await seatTeamOfEleven(page, browser)
  const deviceOfBen = await browser.newContext()
  openDevices.push(deviceOfBen)
  const ben = await deviceOfBen.newPage()
  await followInvitation(ben, page)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(page, 'Blau')).toHaveText(['Ben'])
  await addTestRound(page, 30)

  await page.getByRole('button', { name: 'Abend starten' }).click()

  await expect(cleo.getByRole('region', { name: 'Team Rot' }).getByRole('img')).toHaveCount(11)
  await expect(cleo.getByRole('button', { name: 'Buzzer' })).toBeInViewport({ ratio: 1 })
  await expect(ben.getByRole('button', { name: 'Buzzer' })).toBeInViewport({ ratio: 1 })
  await expect(page.getByRole('button', { name: 'Buzzer' })).toBeInViewport({ ratio: 1 })
  await expectNoHorizontalScrolling(cleo)
  await expect(roundStartBandOf(cleo)).toHaveCount(0)
  await expectTextContrastOfAtLeast4_5(cleo)
})

test('the band of the round start covers neither the content of the round nor any input of a 360 × 640 phone', async ({
  page,
  browser,
}) => {
  await startEveningOfAnnaAndBen(page, browser, [30])

  const band = (await roundStartBandOf(page).boundingBox())!
  await expect(roundStartBandOf(page)).toHaveCSS('pointer-events', 'none')
  for (const covered of [
    page.getByText('Wer buzzert zuerst?'),
    page.getByRole('button', { name: 'Buzzer' }),
    page.getByRole('timer', { name: 'Restzeit' }),
    scoreboardOf(page),
    page.getByText('Runde 1 von 1', { exact: true }),
  ]) {
    expect(overlap(band, (await covered.boundingBox())!)).toBe(false)
  }
})

test('round break names the next round in the Saira Condensed show typeface and fits a 360 × 640 phone with readable text', async ({
  page,
  browser,
}) => {
  await startEveningOfAnnaAndBen(page, browser, [30, 10])

  await page.getByRole('button', { name: 'Buzzer' }).click()

  const upcoming = page.getByRole('region', { name: 'Als Nächstes' })
  await expectDrawnInTheShowTypeface(upcoming.getByText('Testrunde'))
  await expectNoHorizontalScrolling(page)
  // axe cannot judge digits in the middle of counting up; the score settles on 30.
  await expect(scoreboardOf(page).getByText('30', { exact: true })).toBeVisible()
  await expectTextContrastOfAtLeast4_5(page)
})

test('result page announces the winner in the Saira Condensed show typeface and fits a 360 × 640 phone with readable text', async ({
  page,
  browser,
}) => {
  await startEveningOfAnnaAndBen(page, browser, [30])

  await page.getByRole('button', { name: 'Buzzer' }).click()

  await expectDrawnInTheShowTypeface(page.getByRole('heading', { name: 'Rot gewinnt' }))
  await expectNoHorizontalScrolling(page)
  // Confetti falls over the text for four seconds after the result.
  await expect(page.getByTestId('confetti')).toHaveCount(0, { timeout: 6_000 })
  await expectTextContrastOfAtLeast4_5(page)
})

async function expectOnThePixelStage(onPage: Page) {
  await expect(onPage.getByTestId('stage')).toBeVisible()
  const backdrop = onPage.getByTestId('look-backdrop')
  await expect(backdrop).toHaveAttribute('data-backdrop', 'pixel')
  expect(
    await onPage.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--frame-top'),
    ),
  ).toBe('#a99cff')
  await expect(backdrop).toHaveCSS('background-image', /^url\("data:image\/png/)
  await expect(backdrop).toHaveCSS('image-rendering', 'pixelated')
  await expect(onPage.getByTestId('scanlines')).toBeVisible()
}

test('start, join, lobby, game, round break, result and spectator view stand on the Pixel stage', async ({
  page,
  browser,
}) => {
  const deviceOfBen = await browser.newContext()
  const television = await browser.newContext()
  openDevices.push(deviceOfBen, television)
  const ben = await deviceOfBen.newPage()
  const screen = await television.newPage()

  await page.goto('/')
  await expectOnThePixelStage(page)
  await openRoom(page, 'Anna', 'Rot')
  await expect(roomCode(page)).toBeVisible()
  await expectOnThePixelStage(page)
  await followInvitation(ben, page)
  await expectOnThePixelStage(ben)
  await joinRoom(ben, 'Ben', 'Blau')
  await followInvitation(screen, page)
  await screen.getByRole('button', { name: 'Zuschauen' }).click()
  await expect(screen.getByRole('main', { name: 'Zuschaueransicht' })).toBeVisible()
  await expectOnThePixelStage(screen)
  await expect(playersIn(page, 'Blau')).toHaveText(['Ben'])
  await addTestRound(page, 30)
  await addTestRound(page, 10)

  await page.getByRole('button', { name: 'Abend starten' }).click()
  await expect(page.getByRole('button', { name: 'Buzzer' })).toBeVisible()
  await expectOnThePixelStage(page)
  await page.getByRole('button', { name: 'Buzzer' }).click()
  await expect(page.getByRole('region', { name: 'Als Nächstes' })).toBeVisible()
  await expectOnThePixelStage(page)
  await page.getByRole('button', { name: 'Nächste Runde starten' }).click()
  await page.getByRole('button', { name: 'Buzzer' }).click()
  await expect(page.getByRole('heading', { name: 'Rot gewinnt' })).toBeVisible()
  await expectOnThePixelStage(page)
  await expectOnThePixelStage(screen)
})

test('the footer of a round on the television is a pill of quiet glass in a blue metal frame', async ({
  page,
  browser,
}) => {
  const television = await browser.newContext({ viewport: { width: 1920, height: 1080 } })
  openDevices.push(television)
  const screen = await television.newPage()
  await seatAnnaAndBen(page, browser)
  await followInvitation(screen, page)
  await screen.getByRole('button', { name: 'Zuschauen' }).click()
  await addTestRound(page, 30)
  await page.getByRole('button', { name: 'Abend starten' }).click()

  const footer = screen.getByTestId('round-footer')
  await expect(footer).toHaveCSS('background-color', QUIET_PANEL)
  await expect(footer).toHaveCSS('border-top-color', QUIET_FRAME_TOP)
  const { radius, height } = await footer.evaluate((element) => ({
    radius: parseFloat(getComputedStyle(element).borderTopLeftRadius),
    height: element.getBoundingClientRect().height,
  }))
  expect(radius).toBeGreaterThanOrEqual(height / 2)
})

test('on the phone the survey board shows found and hidden answers on chrome tiles and the points of found ones on a gold field', async ({
  page,
  browser,
}) => {
  await seatAnnaAndBen(page, browser)
  await addSurveyBoard(page, { questions: 1, boardSize: 3, stealEnabled: false })
  await page.getByRole('button', { name: 'Abend starten' }).click()
  await page.getByRole('button', { name: 'Buzzer' }).click()
  await page.getByLabel('Antwort', { exact: true }).fill('Zzzz Quatsch')
  await page.getByRole('button', { name: 'Abschicken' }).click()
  await page.getByRole('button', { name: 'Doch richtig' }).click()
  await page
    .getByRole('group', { name: 'Doch richtig' })
    .getByRole('button', { name: 'Platz 1' })
    .click()

  const slots = page.getByRole('list', { name: 'Brett' }).getByRole('listitem')
  await expect(slots.first()).toHaveText(/^1.+\d$/)
  await expect(slots.first()).toHaveCSS('background-color', CHROME_TILE)
  await expect(slots.first()).toHaveCSS('border-top-color', CHROME_EDGE)
  const points = slots.first().getByText(/^\d+$/).last()
  await expect(points).toHaveCSS('color', ON_GOLD)
  await expect(points).toHaveCSS('background-color', GOLD_FIELD)
  await expectToGlowInItsOwnColour(points)
  await expect(slots.nth(1)).toHaveCSS('background-color', CHROME_TILE)
  await expect(slots.nth(1)).toHaveCSS('border-top-color', CHROME_EDGE)
})

test('figures are drawn from crisp square pixels, 64 px wide next to the nickname on the start page', async ({
  page,
}) => {
  await page.goto('/')

  const figure = page.getByRole('img', { name: 'Deine Figur' })
  await expect(figure).toHaveAttribute('viewBox', '0 0 32 44')
  await expect(figure).toHaveCSS('image-rendering', 'pixelated')
  await expect(figure).toHaveAttribute('shape-rendering', 'crispEdges')
  expect(await figure.boundingBox()).toMatchObject({ width: 64, height: 88 })
  expect(await figure.locator('circle, ellipse, path, line, polygon, polyline').count()).toBe(0)
})

test('on a television the figures on the podiums are a whole multiple of their 32 pixel grid', async ({
  page,
  browser,
}) => {
  const television = await browser.newContext({ viewport: { width: 1920, height: 1080 } })
  openDevices.push(television)
  const screen = await television.newPage()
  await seatAnnaAndBen(page, browser)
  await followInvitation(screen, page)
  await screen.getByRole('button', { name: 'Zuschauen' }).click()

  for (const [team, nickname] of [
    ['Rot', 'Anna'],
    ['Blau', 'Ben'],
  ] as const) {
    const figure = figureIn(screen, team, nickname)
    await expect(figure).toBeVisible()
    const { width, height } = (await figure.boundingBox())!
    expect(width).toBeGreaterThanOrEqual(64)
    expect(width % 32, `${nickname} is ${width} px wide`).toBe(0)
    expect(height).toBe((width / 32) * 44)
  }
})

test('figures bob and jump in whole pixels of their grid, step by step and without scaling', async ({
  page,
}) => {
  await openRoom(page, 'Anna', 'Rot')
  const motion = figureIn(page, 'Rot', 'Anna').getByTestId('avatar-motion')
  await expect(motion).toHaveCSS('animation-name', 'avatar-bob')
  await expect(motion).toHaveCSS('animation-timing-function', /^steps\(1(, end)?\)$/)

  const transforms = await page.evaluate(() => {
    const found: Record<string, string[]> = {}
    const visit = (rules: CSSRuleList) => {
      for (const rule of rules) {
        if (rule instanceof CSSKeyframesRule && rule.name.startsWith('avatar-')) {
          found[rule.name] = [...rule.cssRules].map(
            (frame) => (frame as CSSKeyframeRule).style.transform,
          )
        } else if ('cssRules' in rule) {
          visit((rule as CSSGroupingRule).cssRules)
        }
      }
    }
    for (const sheet of document.styleSheets) {
      visit(sheet.cssRules)
    }
    return found
  })

  expect(Object.keys(transforms).sort()).toEqual(['avatar-bob', 'avatar-jump'])
  for (const transform of Object.values(transforms).flat()) {
    expect(transform).toMatch(/^(none|translateY\(-?\d+px\))$/)
  }
})

test('the site admin page keeps its plain look without the studio stage', async ({ page }) => {
  await page.goto('/admin')

  await expect(page.getByLabel('Geheimnis')).toBeVisible()
  await expect(page.getByTestId('stage')).toHaveCount(0)
})

test('the spotlights over the television sweep slowly while animations are on and stand still while they are off, and never sweep on a phone', async ({
  page,
  browser,
}) => {
  const television = await browser.newContext({ viewport: { width: 1920, height: 1080 } })
  const televisionWithoutAnimations = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    reducedMotion: 'reduce',
  })
  openDevices.push(television, televisionWithoutAnimations)
  const screen = await television.newPage()
  const stillScreen = await televisionWithoutAnimations.newPage()
  await openRoomInPrimetime(page, 'Anna', 'Rot')

  for (const onScreen of [screen, stillScreen]) {
    await followInvitation(onScreen, page)
    await onScreen.getByRole('button', { name: 'Zuschauen' }).click()
    await expect(onScreen.getByRole('main', { name: 'Zuschaueransicht' })).toBeVisible()
  }

  await expect(screen.getByTestId('spotlight').first()).toHaveCSS(
    'animation-name',
    'spotlight-sweep',
  )
  await expect(stillScreen.getByTestId('spotlight').first()).toHaveCSS('animation-name', 'none')
  await expect(page.getByTestId('spotlight').first()).toHaveCSS('animation-name', 'none')
})

test('the stars of the crest twinkle while animations are on and the whole crest stands still while they are off', async ({
  page,
  browser,
}) => {
  const deviceWithoutAnimations = await browser.newContext({ reducedMotion: 'reduce' })
  openDevices.push(deviceWithoutAnimations)
  const withoutAnimations = await deviceWithoutAnimations.newPage()
  const crestOn = (onPage: Page) => onPage.getByRole('img', { name: 'FriendsDuel' })

  await page.goto('/')
  await withoutAnimations.goto('/')

  await expect(crestOn(page).getByTestId('crest-star').first()).toHaveCSS(
    'animation-name',
    'star-twinkle',
  )
  await expect(crestOn(withoutAnimations)).toHaveCSS('animation-name', 'none')
  for (const star of await crestOn(withoutAnimations).getByTestId('crest-star').all()) {
    await expect(star).toHaveCSS('animation-name', 'none')
  }
})

test('the browser shows the compact crest as the icon of the page', async ({ page }) => {
  await page.goto('/')

  const icon = page.locator('link[rel="icon"]')
  await expect(icon).toHaveAttribute('href', '/favicon.svg')
  await expect(icon).toHaveAttribute('type', 'image/svg+xml')
  const response = await page.request.get('/favicon.svg')
  expect(response.ok()).toBe(true)
  expect(response.headers()['content-type']).toContain('image/svg+xml')
})

test('start page, lobby and spectator view show the full crest, the site admin page the compact one', async ({
  page,
  browser,
}) => {
  const television = await browser.newContext({ viewport: { width: 1920, height: 1080 } })
  const deviceOfSiteAdmin = await browser.newContext()
  openDevices.push(television, deviceOfSiteAdmin)
  const screen = await television.newPage()
  const siteAdmin = await deviceOfSiteAdmin.newPage()
  const crestOn = (onPage: Page) => onPage.getByRole('img', { name: 'FriendsDuel' })

  await page.goto('/')
  await expect(crestOn(page).getByTestId('crest-banner')).toBeVisible()
  await openRoomInPrimetime(page, 'Anna', 'Rot')
  await expect(roomCode(page)).toBeVisible()
  await expect(crestOn(page).getByTestId('crest-banner')).toBeVisible()
  await followInvitation(screen, page)
  await screen.getByRole('button', { name: 'Zuschauen' }).click()
  await expect(crestOn(screen).getByTestId('crest-banner')).toBeVisible()

  await siteAdmin.goto('/admin')
  await expect(crestOn(siteAdmin).getByTestId('crest-medal')).toBeVisible()
  await expect(crestOn(siteAdmin).getByTestId('crest-banner')).toHaveCount(0)
})

test('cards on the stage are pixel blocks with a light edge at the top, a dark one at the bottom and a hard shadow, cards of the site admin page are not', async ({
  page,
  browser,
}) => {
  const deviceOfSiteAdmin = await browser.newContext()
  openDevices.push(deviceOfSiteAdmin)
  const siteAdmin = await deviceOfSiteAdmin.newPage()

  await page.goto('/')
  await siteAdmin.goto('/admin')

  const card = page.getByRole('form', { name: 'Mit Code beitreten' })
  await expect(card).toHaveCSS('border-top-color', PIXEL_FRAME_TOP)
  await expect(card).toHaveCSS('border-bottom-color', PIXEL_FRAME_BOTTOM)
  await expect(card).toHaveCSS('background-color', PIXEL_CARD)
  await expect(card).toHaveCSS('border-top-left-radius', '0px')
  await expect(card).toHaveCSS('box-shadow', /rgba\(0, 0, 0, 0\.6\) 6px 6px 0px 0px/)
  const plainCard = siteAdmin.getByRole('form', { name: 'Anmeldung' })
  await expect(plainCard).not.toHaveCSS('border-top-color', PIXEL_FRAME_TOP)
  await expect(plainCard).toHaveCSS('box-shadow', 'none')
})

test('buttons on the stage shine with a light top edge and a dark bottom edge and sink in when pressed, buttons of the site admin page do not', async ({
  page,
  browser,
}) => {
  const deviceOfSiteAdmin = await browser.newContext()
  openDevices.push(deviceOfSiteAdmin)
  const siteAdmin = await deviceOfSiteAdmin.newPage()
  await page.goto('/')
  await siteAdmin.goto('/admin')

  const mainAction = page.getByRole('button', { name: 'Raum eröffnen' })
  const otherAction = page.getByRole('button', { name: 'Raum suchen' })
  for (const button of [mainAction, otherAction]) {
    await expect(button).toHaveCSS('box-shadow', /0px 1px 0px 0px inset.*0px -3px 0px 0px inset/)
  }
  await expect(mainAction).toHaveCSS('background-color', PIXEL_GOLD)
  await expect(mainAction).toHaveCSS('box-shadow', /rgb\(196, 138, 18\) 0px 4px 0px 0px/)

  const box = (await otherAction.boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await expect(otherAction).toHaveCSS('translate', '0px 4px')
  await page.mouse.up()

  await expect(siteAdmin.getByRole('button', { name: 'Anmelden' })).not.toHaveCSS(
    'box-shadow',
    /inset/,
  )
})

test('the sections of the lobby are headed by spaced-out labels between fine gold lines', async ({
  page,
}) => {
  await openRoomInPrimetime(page, 'Anna', 'Rot')

  for (const section of ['Team Rot', 'Team Blau', 'Playlist']) {
    const title = page.getByRole('region', { name: section }).getByRole('heading').first()
    await expect(title).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
    const lines = await title.evaluate((element) =>
      ['::before', '::after'].map((side) => getComputedStyle(element, side).backgroundImage),
    )
    for (const line of lines) {
      expect(line).toContain(GOLD)
    }
    expect(
      await title.evaluate((element) => parseFloat(getComputedStyle(element).letterSpacing)),
    ).toBeGreaterThan(3)
  }
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)
})

test('the score shows glowing digits in the light team colour on glass in the team colour', async ({
  page,
  browser,
}) => {
  await startEveningOfAnnaAndBen(page, browser, [30])

  const scoreboard = scoreboardOf(page)
  for (const [team, colour, light, glass] of [
    ['Rot', TEAM_RED, TEAM_RED_SOFT, RED_GLASS],
    ['Blau', TEAM_BLUE, TEAM_BLUE_SOFT, BLUE_GLASS],
  ]) {
    const tile = scoreboard.getByTestId('team-score').filter({ hasText: team })
    await expect(tile).toHaveCSS('background-color', glass)
    await expect(tile).toHaveCSS('border-left-color', colour)
    const digits = tile.getByText('0')
    await expect(digits).toHaveCSS('color', light)
    await expectToGlowInItsOwnColour(digits)
  }
})

test('the buzzer is a shiny red mushroom button with a ring and a light edge', async ({
  page,
  browser,
}) => {
  await startEveningOfAnnaAndBen(page, browser, [30])

  const buzzer = page.getByRole('button', { name: 'Buzzer' })
  await expect(buzzer).toHaveCSS('background-color', TEAM_RED)
  await expect(buzzer).toHaveCSS('box-shadow', /0px 4px 0px 0px inset.*0px -8px 0px 0px inset/)
  await expect(buzzer).toHaveCSS('box-shadow', /0px 0px 0px 6px/)
  await expect(buzzer).toHaveCSS('box-shadow', new RegExp(`${escapeRegExp(INK)} 0px 10px 0px 6px`))
})
