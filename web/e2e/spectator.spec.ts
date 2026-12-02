import { expect, test, type BrowserContext, type Page } from '@playwright/test'
import { installFakeAudioContext, namesOf } from '../src/test/FakeAudioContext'
import {
  addTestRound,
  closeOpenDevices,
  device,
  followInvitation,
  invitationLink,
  joinRoom,
  openRoom,
  phone,
  playersIn,
  roomCode,
  roundStartBandOf,
  scoreboardOf,
} from './lobby'
import {
  connectionSwitchOf,
  expectNoHorizontalScrolling,
  expectTextContrastOfAtLeast4_5,
  overlap,
} from './helpers'

test.afterEach(closeOpenDevices)

// axe cannot tell a lone large digit from an icon and leaves its contrast undecided.
const SCORE_DIGITS = '[aria-label="Punktestand"] .tabular-nums'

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
  await anna.getByRole('button', { name: 'Abend starten' }).click()
  await expect(screen.getByText('Runde 1 von 1', { exact: true })).toBeVisible()
  await expect(screen.getByRole('timer', { name: 'Restzeit' })).toBeInViewport({ ratio: 1 })
  await expectAllInViewWithoutScrolling(screen, 'Punktestand', 'Runde', 'Raum-Code')
  // axe cannot judge text in the middle of the band's animation; the band leaves after two seconds.
  await expect(roundStartBandOf(screen)).toBeHidden()
  await expectTextContrastOfAtLeast4_5(screen, SCORE_DIGITS)

  await ben.getByRole('button', { name: 'Buzzer' }).click()
  await expect(screen.getByRole('heading', { name: 'Blau gewinnt' })).toBeVisible()
  await expect(scoreboardOf(screen)).toHaveText(/Rot\s*0.*Blau\s*30/)
  await expectAllInViewWithoutScrolling(screen, 'Punktestand', 'Letzte Runde', 'Raum-Code')
  // Confetti falls over the text for four seconds after the result.
  await expect(screen.getByTestId('confetti')).toBeHidden({ timeout: 6_000 })
  await expectTextContrastOfAtLeast4_5(screen, SCORE_DIGITS)
})

test('two screens follow an evening of two phones, and a screen that lost its connection is back on the current state by itself', async ({
  browser,
}) => {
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

  await anna.getByRole('button', { name: 'Abend starten' }).click()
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
  await anna.getByRole('button', { name: 'Bereit' }).click()
  await expect(screen.getByText('Bereit: Anna')).toBeVisible()
  await ben.getByRole('button', { name: 'Bereit' }).click()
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
  await anna.getByRole('button', { name: 'Abend starten' }).click()
  await expect(screen.getByText('Runde 1 von 1', { exact: true })).toBeVisible()
  await expectNoHorizontalScrolling(screen)

  await ben.getByRole('button', { name: 'Buzzer' }).click()
  await expect(screen.getByRole('heading', { name: 'Blau gewinnt' })).toBeVisible()
  await expectNoHorizontalScrolling(screen)
})

test('the win lets confetti rain over the whole television and puts the winner under a spotlight, a screen without animations keeps only the spotlight, and a reload brings no confetti back', async ({
  browser,
}) => {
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
  await anna.getByRole('button', { name: 'Abend starten' }).click()
  await expect(screen.getByText('Runde 1 von 1', { exact: true })).toBeVisible()

  await ben.getByRole('button', { name: 'Buzzer' }).click()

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
    await expect(blau.getByTestId('stage-lights')).toBeVisible()
    await expect(blau.getByRole('img', { name: 'Pokal' })).toBeVisible()
  }
  await expect(stillScreen.getByTestId('confetti')).toBeHidden()
  await expect(confetti).toHaveCount(0, { timeout: 6_000 })

  await screen.reload()

  await expect(screen.getByRole('heading', { name: 'Blau gewinnt' })).toBeVisible()
  await expect(
    scoreboardOf(screen).getByRole('group', { name: 'Blau 30' }).getByTestId('winner-spotlight'),
  ).toBeVisible()
  await expect(screen.getByTestId('confetti')).toHaveCount(0)
})

test('a television asks after opening to switch the sound on, sounds the show moments live after one click, and the phones stay silent', async ({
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

  await anna.getByRole('button', { name: 'Abend starten' }).click()
  await expect.poll(() => soundsPlayedBy(screen)).toEqual(['roundStart'])
  await ben.getByRole('button', { name: 'Buzzer' }).click()
  await expect(screen.getByRole('heading', { name: 'Blau gewinnt' })).toBeVisible()
  await expect
    .poll(() => soundsPlayedBy(screen))
    .toEqual(['roundStart', 'buzzer', 'points', 'fanfare'])
  for (const player of [anna, ben]) {
    await expect(player.getByRole('heading', { name: 'Blau gewinnt' })).toBeVisible()
    expect(await soundsPlayedBy(player)).toEqual([])
  }
})

test('two televisions each sound a buzzer, and a television that missed a buzzer while its connection was lost does not play it afterwards', async ({
  browser,
}) => {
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
  await anna.getByRole('button', { name: 'Abend starten' }).click()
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

  await anna.getByRole('button', { name: 'Bereit' }).click()
  await ben.getByRole('button', { name: 'Bereit' }).click()
  await expect(screen.getByText('Runde 2 von 2', { exact: true })).toBeVisible()
  await anna.getByRole('button', { name: 'Buzzer' }).click()
  await expect
    .poll(() => soundsPlayedBy(screen))
    .toEqual(['roundStart', 'roundStart', 'buzzer', 'points', 'fanfare'])
  await expect
    .poll(() => soundsPlayedBy(secondScreen))
    .toEqual(['roundStart', 'buzzer', 'points', 'roundStart', 'buzzer', 'points', 'fanfare'])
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
  await anna.getByRole('button', { name: 'Abend starten' }).click()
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
  await anna.getByRole('button', { name: 'Abend starten' }).click()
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
  expect(sentByScreen).toEqual([{ type: 'watchRoom', code }])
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
  await anna.getByRole('button', { name: 'Abend starten' }).click()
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
  await anna.getByRole('button', { name: 'Abend starten' }).click()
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
  await anna.getByRole('button', { name: 'Abend starten' }).click()

  for (const page of [screen, phoneScreen]) {
    await expect(page.getByText('Runde 1 von 1', { exact: true })).toBeVisible()
    for (const sound of [
      soundUnlockBandOf(page),
      page.getByRole('button', { name: 'Ton stumm schalten' }),
    ]) {
      const box = (await sound.boundingBox())!
      for (const covered of [
        scoreboardOf(page),
        page.getByText('Runde 1 von 1', { exact: true }),
        page.getByText('Wer buzzert zuerst?'),
        page.getByText('Am Zug: alle'),
        page.getByRole('timer', { name: 'Restzeit' }),
      ]) {
        expect(overlap(box, (await covered.boundingBox())!)).toBe(false)
      }
    }
  }
})
