import {
  expect,
  test,
  type BrowserContext,
  type Locator,
  type Page,
  type WebSocketRoute,
} from '@playwright/test'
import { installFakeAudioContext, namesOf } from '../src/test/FakeAudioContext'
import { connectionSwitchOf } from './helpers'
import {
  addTestRound,
  chooseLook,
  closeOpenDevices,
  device,
  figureIn,
  followInvitation,
  joinRoom,
  openRoom,
  phone,
  playersIn,
} from './lobby'

test.afterEach(closeOpenDevices)

const TELEVISION = { viewport: { width: 1920, height: 1080 } }

async function watch(screen: Page, memberOfRoom: Page) {
  await followInvitation(screen, memberOfRoom)
  await screen.getByRole('button', { name: 'Zuschauen' }).click()
  await expect(screen.getByRole('main', { name: 'Zuschaueransicht' })).toBeVisible()
}

async function withFakeAudio(context: BrowserContext) {
  await context.addInitScript(installFakeAudioContext, { startsRunning: true })
  return context
}

async function soundsPlayedBy(page: Page) {
  return namesOf(await page.evaluate(() => window.playedSounds))
}

function rootOf(page: Page) {
  return page.locator('html')
}

async function markAsNotReloaded(page: Page) {
  await page.evaluate(() => Object.assign(window, { notReloaded: true }))
}

async function expectNotReloaded(page: Page) {
  expect(await page.evaluate(() => 'notReloaded' in window)).toBe(true)
}

test('when the room admin chooses Comic-Pop, the television and two phones show it without being reloaded', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await watch(screen, anna)
  await expect(playersIn(screen, 'Blau')).toHaveText(['Ben'])
  for (const page of [anna, ben, screen]) {
    await expect(rootOf(page)).toHaveAttribute('data-look', 'pixel')
    await markAsNotReloaded(page)
  }

  await chooseLook(anna, 'Comic-Pop')

  for (const page of [anna, ben, screen]) {
    await expect(rootOf(page)).toHaveAttribute('data-look', 'comic-pop')
    await expect(page.getByTestId('look-backdrop')).toHaveAttribute('data-backdrop', 'comic-pop')
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 210, 63)')
    await expectNotReloaded(page)
  }
})

test('a phone that joins a room in Comic-Pop later shows Comic-Pop from the join page on', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await chooseLook(anna, 'Comic-Pop')

  await followInvitation(ben, anna)

  await expect(rootOf(ben)).toHaveAttribute('data-look', 'comic-pop')
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(ben, 'Blau')).toHaveText(['Ben'])
  await expect(rootOf(ben)).toHaveAttribute('data-look', 'comic-pop')
})

test('a phone that lost its connection in Pixel shows Comic-Pop chosen meanwhile once it is back', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  const connectionOfBen = await connectionSwitchOf(ben)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await connectionOfBen.cut()
  await chooseLook(anna, 'Comic-Pop')
  await expect(rootOf(ben)).toHaveAttribute('data-look', 'pixel')

  connectionOfBen.restore()

  await expect(rootOf(ben)).toHaveAttribute('data-look', 'comic-pop')
})

test('a spectator view opened on a room in Comic-Pop shows Comic-Pop, also after a reload', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await chooseLook(anna, 'Comic-Pop')

  await watch(screen, anna)

  await expect(rootOf(screen)).toHaveAttribute('data-look', 'comic-pop')
  await screen.reload()
  await expect(screen.getByRole('main', { name: 'Zuschaueransicht' })).toBeVisible()
  await expect(rootOf(screen)).toHaveAttribute('data-look', 'comic-pop')
})

test('a change of the look while confetti rains on the result shows the new look on the television without letting the confetti rain or the fanfare sound again', async ({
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
  await ben.getByRole('button', { name: 'Buzzer' }).click()
  await expect(screen.getByTestId('confetti')).toBeVisible()
  const soundsOfTheEvening = ['roundStart', 'buzzer', 'points', 'fanfare']
  await expect.poll(() => soundsPlayedBy(screen)).toEqual(soundsOfTheEvening)

  await chooseLook(anna, 'Comic-Pop')

  await expect(rootOf(screen)).toHaveAttribute('data-look', 'comic-pop')
  await expect(screen.getByRole('heading', { name: 'Blau gewinnt' })).toBeVisible()
  await screen.waitForTimeout(1_000)
  await expect(screen.getByTestId('confetti')).toHaveCount(0)
  expect(await soundsPlayedBy(screen)).toEqual(soundsOfTheEvening)
})

test('on a television without animations the new look stands at once, without any transition or motion', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const screen = await (await device(browser, { ...TELEVISION, reducedMotion: 'reduce' })).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await watch(screen, anna)

  await chooseLook(anna, 'Comic-Pop')

  await expect(rootOf(screen)).toHaveAttribute('data-look', 'comic-pop')
  expect(
    await screen.evaluate(() => ({
      background: getComputedStyle(document.body).backgroundColor,
      transitions: [...document.querySelectorAll('*')].filter(
        (element) => parseFloat(getComputedStyle(element).transitionDuration) > 0,
      ).length,
      animations: document.getAnimations().length,
    })),
  ).toEqual({ background: 'rgb(255, 210, 63)', transitions: 0, animations: 0 })
})

async function serverSideOf(page: Page) {
  const connections: WebSocketRoute[] = []
  await page.routeWebSocket(/\/ws$/, (toPage) => {
    connections.push(toPage.connectToServer())
  })
  return { send: (message: object) => connections.at(-1)!.send(JSON.stringify(message)) }
}

async function roomViewsReceivedBy(page: Page) {
  const views: string[] = []
  await page.routeWebSocket(/\/ws$/, (toPage) => {
    const toServer = toPage.connectToServer()
    toServer.onMessage((message) => {
      toPage.send(message)
      if (String(message).includes('"type":"roomView"')) {
        views.push(String(message))
      }
    })
  })
  return views
}

test('when the room sends Comic-Pop again to a television in Comic-Pop, nothing changes on it', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const screen = await (await device(browser, TELEVISION)).newPage()
  const serverOfAnna = await serverSideOf(anna)
  const viewsOfScreen = await roomViewsReceivedBy(screen)
  await openRoom(anna, 'Anna', 'Rot')
  await chooseLook(anna, 'Comic-Pop')
  await watch(screen, anna)
  await expect(rootOf(screen)).toHaveAttribute('data-look', 'comic-pop')
  await screen.evaluate(() => {
    const changes: string[] = []
    new MutationObserver((records) =>
      changes.push(...records.map((record) => record.attributeName!)),
    ).observe(document.documentElement, { attributes: true })
    Object.assign(window, { changesOfTheRoot: changes })
  })
  await screen
    .getByTestId('look-backdrop')
    .evaluate((backdrop) => backdrop.setAttribute('data-shown-before', ''))
  const viewsBefore = viewsOfScreen.length

  serverOfAnna.send({ type: 'setRoomLook', look: 'comic-pop' })

  await expect.poll(() => viewsOfScreen.length).toBe(viewsBefore + 1)
  expect(viewsOfScreen.at(-1)).toContain('"look":"comic-pop"')
  await expect(rootOf(screen)).toHaveAttribute('data-look', 'comic-pop')
  expect(
    await screen.evaluate(
      () => (window as unknown as { changesOfTheRoot: string[] }).changesOfTheRoot,
    ),
  ).toEqual([])
  await expect(screen.getByTestId('look-backdrop')).toHaveAttribute('data-shown-before')
})

const PRIMETIME_FIGURE_OUTLINE = 'rgb(26, 16, 32)'
const COMIC_POP_FIGURE_OUTLINE = 'rgb(17, 17, 17)'
const PRIMETIME_FIGURE_SHADOW = 'rgba(0, 0, 0, 0.45)'
const COMIC_POP_FIGURE_SHADOW = 'rgba(0, 0, 0, 0.6)'

async function drawingOf(figure: Locator) {
  return figure.evaluate((svg) => {
    const lines = [...svg.querySelectorAll('[stroke="var(--figure-outline)"]')]
    return {
      parts: svg.innerHTML,
      chosenColours: [...svg.querySelectorAll('[fill]:not([fill^="var("])')].map(
        (shape) => getComputedStyle(shape).fill,
      ),
      outlineWidths: lines.map((line) => parseFloat(getComputedStyle(line).strokeWidth)),
      outlineColours: [...new Set(lines.map((line) => getComputedStyle(line).stroke))],
      floorShadow: getComputedStyle(svg.querySelector('[data-testid="avatar-shadow"]')!).fill,
      light: getComputedStyle(svg).filter,
    }
  })
}

test('when the room admin changes the look, a figure keeps its shape, parts and colours, and only its outline, light and shadow follow the new look', async ({
  browser,
}) => {
  const anna = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await chooseLook(anna, 'Primetime')
  const figure = figureIn(anna, 'Rot', 'Anna')
  await expect(figure).toBeVisible()
  const inPrimetime = await drawingOf(figure)

  await chooseLook(anna, 'Comic-Pop')

  await expect(rootOf(anna)).toHaveAttribute('data-look', 'comic-pop')
  const inComicPop = await drawingOf(figure)
  expect(inComicPop.parts).toBe(inPrimetime.parts)
  expect(inComicPop.chosenColours).toEqual(inPrimetime.chosenColours)
  inComicPop.outlineWidths.forEach((width, index) =>
    expect(width).toBeGreaterThan(inPrimetime.outlineWidths[index]),
  )
  expect(inPrimetime.outlineColours).toEqual([PRIMETIME_FIGURE_OUTLINE])
  expect(inComicPop.outlineColours).toEqual([COMIC_POP_FIGURE_OUTLINE])
  expect(inPrimetime.floorShadow).toBe(PRIMETIME_FIGURE_SHADOW)
  expect(inComicPop.floorShadow).toBe(COMIC_POP_FIGURE_SHADOW)
  expect(inComicPop.light).not.toBe(inPrimetime.light)
})
