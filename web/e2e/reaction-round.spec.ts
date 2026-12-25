import { expect, test, type Browser, type Page } from '@playwright/test'
import {
  closeOpenDevices,
  closeSettings,
  device,
  followInvitation,
  joinRoom,
  openRoom,
  openSettings,
  playersIn,
  playlistOf,
  showSettingsSection,
  watchOn,
  entrySettingsOf,
  startEvening,
} from './lobby'

test.afterEach(closeOpenDevices)

const TELEVISION = { viewport: { width: 1920, height: 1080 } }
/** Each way between Ben's phone and the server, so that his presses arrive late. */
const SLOW_WAY_MILLIS = 300

declare global {
  interface Window {
    signalShownAt?: number
    measuredMillis?: number
  }
}

/**
 * A device that notes the moment its signal turns on, on the clock all devices here share, and the
 * time its button shows after the press, because the ranking soon takes the place of the button.
 */
async function deviceNotingTheSignal(browser: Browser, options = {}) {
  const context = await device(browser, options)
  await context.addInitScript(() => {
    new MutationObserver((changes) => {
      for (const change of changes) {
        const element = change.target as HTMLElement
        if (element.dataset.signal === 'on' && window.signalShownAt === undefined) {
          window.signalShownAt = performance.timeOrigin + performance.now()
        }
        const measured = element.getAttribute('aria-label')?.match(/^Reaktionsknopf.* (\d+) ms/)
        if (measured) window.measuredMillis = Number(measured[1])
      }
    }).observe(document, {
      attributes: true,
      attributeFilter: ['data-signal', 'aria-label'],
      subtree: true,
    })
  })
  return context.newPage()
}

async function slowConnection(page: Page) {
  await page.routeWebSocket(/\/ws$/, (ws) => {
    const server = ws.connectToServer()
    ws.onMessage((message) => setTimeout(() => server.send(message), SLOW_WAY_MILLIS))
    server.onMessage((message) => setTimeout(() => ws.send(message), SLOW_WAY_MILLIS))
  })
}

async function addReactionRound(page: Page, heats: number) {
  const menu = await openSettings(page, 'Playlist')
  const entries = menu.getByRole('listitem')
  const position = await entries.count()
  await menu.getByRole('button', { name: 'Reaktionsrunde hinzufügen' }).click()
  await expect(entries).toHaveCount(position + 1)
  const round = await entrySettingsOf(page, position)
  await round.getByLabel('Durchgänge').fill(String(heats))
  await expect(
    (await showSettingsSection(page, 'Playlist')).getByRole('listitem').nth(position),
  ).toContainText(heats === 1 ? '1 Durchgang · 10 Punkte' : `${heats} Durchgänge · 10 Punkte`)
  await closeSettings(page)
}

function button(page: Page) {
  return page.getByRole('button', { name: /^Reaktionsknopf/ })
}

async function annaAndSlowBen(browser: Browser) {
  const anna = await deviceNotingTheSignal(browser)
  const ben = await deviceNotingTheSignal(browser)
  await slowConnection(ben)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  return { anna, ben }
}

test('two phones without a main screen show the signal together, and the slower connection wins with the shorter time', async ({
  browser,
}) => {
  const { anna, ben } = await annaAndSlowBen(browser)
  await addReactionRound(anna, 1)
  await expect(playlistOf(ben).getByRole('listitem')).toHaveText([
    /Reaktionsrunde.*1 Durchgang · 10 Punkte/,
  ])
  // Some clock syncs over the slow way have come back by now.
  await ben.waitForTimeout(2_000)

  await startEvening(anna)

  for (const page of [anna, ben]) {
    await expect(page.getByText('Durchgang 1 von 1')).toBeVisible()
    await expect(button(page)).toHaveAccessibleName('Reaktionsknopf: Warten …')
    await expect(page.getByRole('button', { name: 'Buzzer' })).toHaveCount(0)
  }
  await expect(button(ben)).toHaveAccessibleName('Reaktionsknopf: JETZT!', { timeout: 10_000 })
  // Faster than 100 ms would be a false start.
  await ben.waitForTimeout(150)
  await button(ben).dispatchEvent('pointerdown')
  await expect(button(anna)).toHaveAccessibleName('Reaktionsknopf: JETZT!')
  await anna.waitForTimeout(600)
  await button(anna).dispatchEvent('pointerdown')

  const shownAt = await Promise.all(
    [anna, ben].map((page) => page.evaluate(() => window.signalShownAt!)),
  )
  expect(Math.abs(shownAt[0] - shownAt[1])).toBeLessThanOrEqual(50)
  const measuredOn = async (page: Page) =>
    (await page.waitForFunction(() => window.measuredMillis)).jsonValue()
  const bensTime = (await measuredOn(ben))!
  const annasTime = (await measuredOn(anna))!
  expect(bensTime).toBeLessThan(annasTime)

  for (const page of [anna, ben]) {
    const rows = page.getByRole('list', { name: 'Siegertreppchen' }).getByRole('listitem')
    await expect(rows).toHaveCount(2)
    await expect(rows.first()).toContainText('Ben')
    await expect(rows.first()).toContainText(`${bensTime} ms`)
    await expect(page.getByText('Am schnellsten: Ben · Punkte für Team Blau')).toBeVisible()
  }
})

test('a press before the signal shows "Zu früh!" at once and counts as a false start', async ({
  browser,
}) => {
  const { anna, ben } = await annaAndSlowBen(browser)
  await addReactionRound(anna, 1)
  await startEvening(anna)
  await expect(button(anna)).toHaveAccessibleName('Reaktionsknopf: Warten …')

  await anna.keyboard.press('Space')

  await expect(button(anna)).toHaveAccessibleName('Reaktionsknopf: Zu früh!')
  await expect(button(ben)).toHaveAccessibleName('Reaktionsknopf: JETZT!', { timeout: 10_000 })
  await ben.waitForTimeout(150)
  await button(ben).dispatchEvent('pointerdown')
  const listed = (list: string) => anna.getByRole('list', { name: list }).getByRole('listitem')
  await expect(listed('Siegertreppchen')).toHaveText([/Ben.*ms/])
  await expect(listed('Rangliste')).toHaveText([/Anna.*zu früh/])
})

test('a main screen of 1920 × 1080 shows waiting, the signal and the ranking without scrolling and without a button', async ({
  browser,
}) => {
  const { anna, ben } = await annaAndSlowBen(browser)
  const screen = await (await device(browser, TELEVISION)).newPage()
  await watchOn(screen, anna)
  await addReactionRound(anna, 1)

  await startEvening(anna)

  const roundView = screen.getByTestId('round-view')
  await expect(roundView.getByText('Warten …')).toBeVisible()
  await expect(roundView.getByText(/Das Signal kommt auch auf eurem Handy/)).toBeVisible()
  await expect(screen.getByRole('button', { name: /Reaktionsknopf/ })).toHaveCount(0)
  await expect(roundView.getByText('JETZT!')).toBeVisible({ timeout: 10_000 })
  await anna.waitForTimeout(150)
  await button(anna).dispatchEvent('pointerdown')
  await button(ben).dispatchEvent('pointerdown')

  await expect(
    roundView.getByRole('list', { name: 'Rangliste' }).getByRole('listitem'),
  ).toHaveCount(2)
  const overflow = await screen.evaluate(() => ({
    down: document.documentElement.scrollHeight - document.documentElement.clientHeight,
    across: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  }))
  expect(overflow).toEqual({ down: 0, across: 0 })
  await expect(roundView).toBeInViewport({ ratio: 1 })
})
