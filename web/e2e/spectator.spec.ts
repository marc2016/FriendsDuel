import { expect, test, type Page } from '@playwright/test'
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
  scoreboardOf,
} from './lobby'
import { connectionSwitchOf, expectTextContrastOfAtLeast4_5 } from './helpers'

test.afterEach(closeOpenDevices)

// axe cannot tell a lone large digit from an icon and leaves its contrast undecided.
const SCORE_DIGITS = '[aria-label="Punktestand"] .tabular-nums'

const TELEVISION = { viewport: { width: 1920, height: 1080 } }

async function watch(screen: Page, memberOfRoom: Page) {
  await followInvitation(screen, memberOfRoom)
  await screen.getByRole('button', { name: 'Zuschauen' }).click()
  await expect(screen.getByRole('main', { name: 'Zuschaueransicht' })).toBeVisible()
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

async function expectNoSidewaysScrolling(screen: Page) {
  const across = await screen.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(across).toBe(0)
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
  await expect(screen.getByText('Runde 1 von 1')).toBeVisible()
  await expect(screen.getByRole('timer', { name: 'Restzeit' })).toBeInViewport({ ratio: 1 })
  await expectAllInViewWithoutScrolling(screen, 'Punktestand', 'Runde', 'Raum-Code')
  await expectTextContrastOfAtLeast4_5(screen, SCORE_DIGITS)

  await ben.getByRole('button', { name: 'Buzzer' }).click()
  await expect(screen.getByRole('heading', { name: 'Blau gewinnt' })).toBeVisible()
  await expect(scoreboardOf(screen)).toHaveText(/Rot\s*0.*Blau\s*30/)
  await expectAllInViewWithoutScrolling(screen, 'Punktestand', 'Letzte Runde', 'Raum-Code')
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
    await expect(page.getByText('Runde 1 von 2')).toBeVisible()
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
    await expect(page.getByText('Runde 2 von 2')).toBeVisible()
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
  await expectNoSidewaysScrolling(screen)

  await addTestRound(anna, 30)
  await anna.getByRole('button', { name: 'Abend starten' }).click()
  await expect(screen.getByText('Runde 1 von 1')).toBeVisible()
  await expectNoSidewaysScrolling(screen)

  await ben.getByRole('button', { name: 'Buzzer' }).click()
  await expect(screen.getByRole('heading', { name: 'Blau gewinnt' })).toBeVisible()
  await expectNoSidewaysScrolling(screen)
})
