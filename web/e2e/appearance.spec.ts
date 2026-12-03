import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test'
import {
  addTestRound,
  figureIn,
  followInvitation,
  joinRoom,
  openRoom,
  openSettings,
  playersIn,
  roomCode,
  roundStartBandOf,
  scoreboardOf,
} from './lobby'
import { expectNoHorizontalScrolling, expectTextContrastOfAtLeast4_5, overlap } from './helpers'

const DEEP_BLUE_STAGE = 'rgb(11, 19, 64)'
const TEAM_RED = 'rgb(255, 59, 59)'
const TEAM_BLUE = 'rgb(39, 196, 255)'
const GOLD = 'rgb(255, 200, 61)'
const INK = 'rgb(10, 15, 46)'

const openDevices: BrowserContext[] = []

test.afterEach(async () => {
  for (const device of openDevices.splice(0)) {
    await device.close()
  }
})

async function startEveningOfAnnaAndBen(anna: Page, browser: Browser, roundPoints: number[]) {
  const deviceOfBen = await browser.newContext()
  openDevices.push(deviceOfBen)
  const ben = await deviceOfBen.newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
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

test('start page is a deep blue stage that fits a 360 × 640 phone with readable text', async ({
  page,
}) => {
  await page.goto('/')

  await expect(page.locator('body')).toHaveCSS('background-color', DEEP_BLUE_STAGE)
  await expect(page.getByText('Rot', { exact: true })).toHaveCSS('border-top-color', TEAM_RED)
  await expect(page.getByText('Blau', { exact: true })).toHaveCSS('border-top-color', TEAM_BLUE)
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)

  await page.getByRole('radio', { name: 'Rot' }).check()
  await page.getByRole('button', { name: 'Raum eröffnen' }).click()
  await expect(page.getByRole('alert')).toBeVisible()
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)
})

test('the main action on the start page shines in gold', async ({ page }) => {
  await page.goto('/')

  const openRoomButton = page.getByRole('button', { name: 'Raum eröffnen' })
  await expect(openRoomButton).toHaveCSS('background-color', GOLD)
  await expect(openRoomButton).toHaveCSS('box-shadow', /rgba\(255, 200, 61/)
})

test('the main action on the stage has a thick dark outline with a fixed bottom edge, the main action of the site admin page does not', async ({
  page,
  browser,
}) => {
  const deviceOfSiteAdmin = await browser.newContext()
  openDevices.push(deviceOfSiteAdmin)
  const siteAdmin = await deviceOfSiteAdmin.newPage()
  await page.goto('/')
  await siteAdmin.goto('/admin')

  const mainAction = page.getByRole('button', { name: 'Raum eröffnen' })
  await expect(mainAction).toHaveCSS('border-top-width', '3px')
  await expect(mainAction).toHaveCSS('border-bottom-color', INK)
  await expect(mainAction).toHaveCSS(
    'box-shadow',
    new RegExp(`${escapeRegExp(INK)} 0px 5px 0px 0px`),
  )
  await expect(siteAdmin.getByRole('button', { name: 'Anmelden' })).not.toHaveCSS(
    'border-top-width',
    '3px',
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

  await openRoom(page, 'Anna', 'Rot')
  await openRoom(withoutAnimations, 'Ben', 'Blau')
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
  await openRoom(page, 'Anna', 'Rot')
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
  await openRoom(page, 'Anna', 'Rot')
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
  await openRoom(page, 'Anna', 'Rot')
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

test('lobby is a deep blue stage with both team colours that fits a 360 × 640 phone with readable text', async ({
  page,
}) => {
  await openRoom(page, 'Maximilian-Alexander', 'Blau')
  await expect(roomCode(page)).toBeVisible()

  await expect(page.locator('body')).toHaveCSS('background-color', DEEP_BLUE_STAGE)
  for (const [team, colour] of [
    ['Team Rot', TEAM_RED],
    ['Team Blau', TEAM_BLUE],
  ]) {
    await expect(page.getByRole('region', { name: team }).getByTestId('podium-desk')).toHaveCSS(
      'background-image',
      new RegExp(escapeRegExp(colour)),
    )
  }
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)
})

test('a team of eleven stands with all figures and nicknames on its podium in the lobby of a 360 × 640 phone, without horizontal scrolling and with readable text', async ({
  page,
  browser,
}) => {
  test.setTimeout(60_000)
  await openRoom(page, 'Anna', 'Rot')

  const [, , cleo] = await seatTeamOfEleven(page, browser)

  const podium = cleo.getByRole('region', { name: 'Team Rot' })
  await expect(podium.getByRole('img')).toHaveCount(11)
  await expect(podium.getByTestId('nickname')).toHaveCount(11)
  await expect(podium.getByTestId('nickname').first()).toHaveText('Anna')
  await expectNoHorizontalScrolling(cleo)
  await expectTextContrastOfAtLeast4_5(cleo)
})

test('the room code in the lobby is set in the Anton show typeface', async ({ page }) => {
  await openRoom(page, 'Anna', 'Rot')

  await expect(roomCode(page)).toHaveCSS('font-family', /Anton/)
})

test('the stage lights around the room code chase while animations are on and stand lit while they are off', async ({
  page,
  browser,
}) => {
  const deviceWithoutAnimations = await browser.newContext({ reducedMotion: 'reduce' })
  openDevices.push(deviceWithoutAnimations)
  const withoutAnimations = await deviceWithoutAnimations.newPage()
  await openRoom(page, 'Anna', 'Rot')
  await openRoom(withoutAnimations, 'Ben', 'Blau')

  const lampOf = (onPage: Page) => onPage.getByTestId('stage-lights').locator('.lamp').first()
  await expect(lampOf(page)).toHaveCSS('animation-name', 'lamp-chase')
  await expect(lampOf(withoutAnimations)).toHaveCSS('animation-name', 'none')
  await expect(lampOf(withoutAnimations)).toHaveCSS('opacity', '1')
})

test('the room code in the lobby stands on an LED wall with a thick dark outline whose LEDs blink while animations are on and stay lit while they are off', async ({
  page,
  browser,
}) => {
  const deviceWithoutAnimations = await browser.newContext({ reducedMotion: 'reduce' })
  openDevices.push(deviceWithoutAnimations)
  const withoutAnimations = await deviceWithoutAnimations.newPage()
  await openRoom(page, 'Anna', 'Rot')
  await openRoom(withoutAnimations, 'Ben', 'Blau')

  const ledWall = page.getByTestId('led-wall')
  await expect(ledWall.locator(roomCode(page))).toBeVisible()
  await expect(ledWall).toHaveCSS('border-top-width', '3px')
  await expect(ledWall).toHaveCSS('border-top-color', INK)
  await expect(ledWall).toHaveCSS('box-shadow', new RegExp(`${escapeRegExp(INK)} 0px 5px 0px 0px`))
  const ledOf = (onPage: Page) => onPage.getByTestId('led-wall').getByTestId('led').first()
  await expect(ledOf(page)).toHaveCSS('background-color', GOLD)
  await expect(ledOf(page)).toHaveCSS('animation-name', 'led-blink')
  await expect(ledOf(withoutAnimations)).toHaveCSS('animation-name', 'none')
  await expect(ledOf(withoutAnimations)).toHaveCSS('opacity', '1')
})

test('join page is a deep blue stage that fits a 360 × 640 phone with readable text', async ({
  page,
  browser,
}) => {
  const deviceOfAnna = await browser.newContext()
  openDevices.push(deviceOfAnna)
  const anna = await deviceOfAnna.newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(page, anna)

  await expect(page.locator('body')).toHaveCSS('background-color', DEEP_BLUE_STAGE)
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)

  await joinRoom(page, 'A', 'Blau')
  await expect(page.getByRole('alert')).toHaveText('Der Spitzname muss 2 bis 20 Zeichen lang sein.')
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)
})

test('the title of the join page is set in the Anton show typeface', async ({ page, browser }) => {
  const deviceOfAnna = await browser.newContext()
  openDevices.push(deviceOfAnna)
  const anna = await deviceOfAnna.newPage()
  await openRoom(anna, 'Anna', 'Rot')

  await followInvitation(page, anna)

  await expect(page.getByRole('heading', { name: /^Raum / })).toHaveCSS('font-family', /Anton/)
})

test('lobby of the room admin and the settings menu with actions on other players fit a 360 × 640 phone with readable text', async ({
  page,
  browser,
}) => {
  const deviceOfBen = await browser.newContext()
  openDevices.push(deviceOfBen)
  const ben = await deviceOfBen.newPage()
  await openRoom(page, 'Anna', 'Rot')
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

test('game page shows the points in the Anton show typeface and fits a 360 × 640 phone with readable text and the buzzer of the room admin in view', async ({
  page,
  browser,
}) => {
  await startEveningOfAnnaAndBen(page, browser, [30])

  await expect(page.getByRole('button', { name: 'Buzzer' })).toBeInViewport({ ratio: 1 })

  await expect(scoreboardOf(page).getByText('0').first()).toHaveCSS('font-family', /Anton/)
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
  await openRoom(page, 'Anna', 'Rot')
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

test('round break names the next round in the Anton show typeface and fits a 360 × 640 phone with readable text', async ({
  page,
  browser,
}) => {
  await startEveningOfAnnaAndBen(page, browser, [30, 10])

  await page.getByRole('button', { name: 'Buzzer' }).click()

  const upcoming = page.getByRole('region', { name: 'Als Nächstes' })
  await expect(upcoming.getByText('Testrunde')).toHaveCSS('font-family', /Anton/)
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)
})

test('result page announces the winner in the Anton show typeface and fits a 360 × 640 phone with readable text', async ({
  page,
  browser,
}) => {
  await startEveningOfAnnaAndBen(page, browser, [30])

  await page.getByRole('button', { name: 'Buzzer' }).click()

  await expect(page.getByRole('heading', { name: 'Rot gewinnt' })).toHaveCSS('font-family', /Anton/)
  await expectNoHorizontalScrolling(page)
  // Confetti falls over the text for four seconds after the result.
  await expect(page.getByTestId('confetti')).toHaveCount(0, { timeout: 6_000 })
  await expectTextContrastOfAtLeast4_5(page)
})

async function expectOnTheStudioStage(onPage: Page) {
  await expect(onPage.getByTestId('stage')).toBeVisible()
  await expect(onPage.getByTestId('spotlight')).toHaveCount(3)
  const floor = onPage.getByTestId('stage-floor')
  await expect(floor).toBeVisible()
  for (const colour of ['rgba(255, 200, 61', 'rgba(255, 59, 59', 'rgba(39, 196, 255']) {
    await expect(floor).toHaveCSS(
      'background-image',
      new RegExp(`repeating-linear-gradient\\(90deg.*${escapeRegExp(colour)}`),
    )
  }
}

test('start, join, lobby, game, round break, result and spectator view stand on the studio stage', async ({
  page,
  browser,
}) => {
  const deviceOfBen = await browser.newContext()
  const television = await browser.newContext()
  openDevices.push(deviceOfBen, television)
  const ben = await deviceOfBen.newPage()
  const screen = await television.newPage()

  await page.goto('/')
  await expectOnTheStudioStage(page)
  await openRoom(page, 'Anna', 'Rot')
  await expect(roomCode(page)).toBeVisible()
  await expectOnTheStudioStage(page)
  await followInvitation(ben, page)
  await expectOnTheStudioStage(ben)
  await joinRoom(ben, 'Ben', 'Blau')
  await followInvitation(screen, page)
  await screen.getByRole('button', { name: 'Zuschauen' }).click()
  await expect(screen.getByRole('main', { name: 'Zuschaueransicht' })).toBeVisible()
  await expectOnTheStudioStage(screen)
  await expect(playersIn(page, 'Blau')).toHaveText(['Ben'])
  await addTestRound(page, 30)
  await addTestRound(page, 10)

  await page.getByRole('button', { name: 'Abend starten' }).click()
  await expect(page.getByRole('button', { name: 'Buzzer' })).toBeVisible()
  await expectOnTheStudioStage(page)
  await page.getByRole('button', { name: 'Buzzer' }).click()
  await expect(page.getByRole('region', { name: 'Als Nächstes' })).toBeVisible()
  await expectOnTheStudioStage(page)
  await page.getByRole('button', { name: 'Nächste Runde starten' }).click()
  await page.getByRole('button', { name: 'Buzzer' }).click()
  await expect(page.getByRole('heading', { name: 'Rot gewinnt' })).toBeVisible()
  await expectOnTheStudioStage(page)
  await expectOnTheStudioStage(screen)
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
  await openRoom(page, 'Anna', 'Rot')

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
  await openRoom(page, 'Anna', 'Rot')
  await expect(roomCode(page)).toBeVisible()
  await expect(crestOn(page).getByTestId('crest-banner')).toBeVisible()
  await followInvitation(screen, page)
  await screen.getByRole('button', { name: 'Zuschauen' }).click()
  await expect(crestOn(screen).getByTestId('crest-banner')).toBeVisible()

  await siteAdmin.goto('/admin')
  await expect(crestOn(siteAdmin).getByTestId('crest-medal')).toBeVisible()
  await expect(crestOn(siteAdmin).getByTestId('crest-banner')).toHaveCount(0)
})

test('cards on the stage have a thick dark outline with a fixed bottom edge and a light edge on top, cards of the site admin page do not', async ({
  page,
  browser,
}) => {
  const deviceOfSiteAdmin = await browser.newContext()
  openDevices.push(deviceOfSiteAdmin)
  const siteAdmin = await deviceOfSiteAdmin.newPage()

  await page.goto('/')
  await siteAdmin.goto('/admin')

  const card = page.getByRole('form', { name: 'Mit Code beitreten' })
  await expect(card).toHaveCSS('border-top-color', INK)
  await expect(card).toHaveCSS('box-shadow', /inset/)
  await expect(card).toHaveCSS('box-shadow', new RegExp(`${escapeRegExp(INK)} 0px 0px 0px 2px`))
  await expect(card).toHaveCSS('box-shadow', new RegExp(`${escapeRegExp(INK)} 0px 5px 0px 2px`))
  const plainCard = siteAdmin.getByRole('form', { name: 'Anmeldung' })
  await expect(plainCard).not.toHaveCSS('border-top-color', INK)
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
  await expect(mainAction).toHaveCSS('background-color', GOLD)
  await expect(mainAction).toHaveCSS('box-shadow', /rgba\(255, 200, 61/)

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

test('the sections of the lobby are headed by title bands', async ({ page }) => {
  await openRoom(page, 'Anna', 'Rot')

  for (const section of ['Team Rot', 'Team Blau', 'Playlist']) {
    const title = page.getByRole('region', { name: section }).getByRole('heading').first()
    await expect(title).toHaveCSS('background-color', INK)
    await expect(title).toHaveCSS('border-top-color', GOLD)
    await expect(title).toHaveCSS('border-bottom-color', GOLD)
  }
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)
})

test('the score is a light board of glowing digits in the team colour on a dark dotted field', async ({
  page,
  browser,
}) => {
  await startEveningOfAnnaAndBen(page, browser, [30])

  const scoreboard = scoreboardOf(page)
  for (const [team, colour] of [
    ['Rot', TEAM_RED],
    ['Blau', TEAM_BLUE],
  ]) {
    const board = scoreboard.getByTestId('team-score').filter({ hasText: team })
    const field = board.getByTestId('light-board')
    await expect(field).toHaveCSS('background-color', INK)
    await expect(field).toHaveCSS('mask-image', /radial-gradient/)
    await expect(board.getByText('0')).toHaveCSS('text-shadow', new RegExp(escapeRegExp(colour)))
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

test('the stage lights around the room code glow, are mirrored on the stage floor and have a thick dark outline with a fixed bottom edge', async ({
  page,
}) => {
  await openRoom(page, 'Anna', 'Rot')

  const stageLights = page.getByTestId('stage-lights')
  await expect(stageLights).toHaveCSS(
    'box-shadow',
    /rgba\(255, 200, 61, [\d.]+\) 0px 0px \d+px 0px, rgba\(255, 200, 61, [\d.]+\) 0px \d+px \d+px -\d+px/,
  )
  await expect(stageLights).toHaveCSS(
    'box-shadow',
    new RegExp(`${escapeRegExp(INK)} 0px 0px 0px 3px`),
  )
  await expect(stageLights).toHaveCSS(
    'box-shadow',
    new RegExp(`${escapeRegExp(INK)} 0px 5px 0px 3px`),
  )
})
