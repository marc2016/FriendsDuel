import {
  expect,
  type Browser,
  type BrowserContext,
  type BrowserContextOptions,
  type Page,
} from '@playwright/test'

const openDevices: BrowserContext[] = []

export async function device(browser: Browser, options?: BrowserContextOptions) {
  const context = await browser.newContext(options)
  openDevices.push(context)
  return context
}

export async function phone(browser: Browser, options?: BrowserContextOptions) {
  return (await device(browser, options)).newPage()
}

export async function closeOpenDevices() {
  for (const openDevice of openDevices.splice(0)) {
    await openDevice.close()
  }
}

export async function openRoom(page: Page, nickname: string, team: 'Rot' | 'Blau') {
  await givePointsToAddedTestRoundsOf(page)
  await page.goto('/')
  await page.getByLabel('Spitzname').fill(nickname)
  await page.getByRole('radio', { name: team }).check()
  await page.getByRole('button', { name: 'Raum eröffnen' }).click()
}

export async function followInvitation(page: Page, memberOfRoom: Page) {
  await page.goto((await invitationLink(memberOfRoom).textContent())!)
  await expect(page.getByRole('heading', { name: /^Raum / })).toBeVisible()
}

export async function joinRoom(page: Page, nickname: string, team: 'Rot' | 'Blau') {
  await page.getByLabel('Spitzname').fill(nickname)
  await page.getByRole('radio', { name: team }).check()
  await page.getByRole('button', { name: 'Beitreten' }).click()
}

export async function rememberedSeat(page: Page) {
  let sessionKey: string | null = null
  await expect
    .poll(async () => {
      sessionKey = await page.evaluate(() => window.localStorage.getItem('friendsduel.sessionKey'))
      return sessionKey
    })
    .toBeTruthy()
  return sessionKey!
}

export function playersIn(page: Page, team: 'Rot' | 'Blau') {
  return page.getByRole('region', { name: `Team ${team}` }).getByTestId('nickname')
}

export function roomCode(page: Page) {
  return page.locator('dt:text-is("Raum-Code") + dd')
}

export function invitationLink(page: Page) {
  return page.locator('dt:text-is("Einladungslink") + dd')
}

type SettingsSection = 'Raum' | 'Playlist' | 'Spiele' | 'Spieler' | 'Punkte'

export async function openSettings(page: Page, section: SettingsSection) {
  await page.getByRole('button', { name: 'Einstellungen' }).click()
  const menu = settingsMenuOf(page)
  await menu.getByRole('tab', { name: section }).click()
  return menu
}

export function settingsMenuOf(page: Page) {
  return page.getByRole('dialog', { name: 'Einstellungen' })
}

export async function closeSettings(page: Page) {
  await settingsMenuOf(page).getByRole('button', { name: 'Schließen' }).click()
  await expect(settingsMenuOf(page)).toHaveCount(0)
}

const DEFAULT_TEST_ROUND_POINTS = 10
const testRoundPointsToAdd = new WeakMap<Page, number[]>()

// The menu adds a round with the default settings of its round type. Until a test can set
// the points of a round in the menu, the points travel along with the message that adds it.
async function givePointsToAddedTestRoundsOf(page: Page) {
  const pointsToAdd: number[] = []
  testRoundPointsToAdd.set(page, pointsToAdd)
  await page.routeWebSocket(/\/ws$/, (toPage) => {
    const toServer = toPage.connectToServer()
    toPage.onMessage((message) => {
      const sent = JSON.parse(String(message))
      if (sent.type === 'addPlaylistEntry' && pointsToAdd.length > 0) {
        sent.settings = { points: pointsToAdd.shift() }
      }
      toServer.send(JSON.stringify(sent))
    })
  })
}

export async function addTestRound(page: Page, points: number) {
  const pointsToAdd = testRoundPointsToAdd.get(page)
  if (pointsToAdd) {
    pointsToAdd.push(points)
  } else if (points !== DEFAULT_TEST_ROUND_POINTS) {
    throw new Error('Only the page that opened the room adds test rounds with other points.')
  }
  const menu = await openSettings(page, 'Playlist')
  const entries = menu.getByRole('listitem')
  const entriesBefore = await entries.count()
  await menu.getByLabel('Rundentyp').selectOption({ label: 'Testrunde' })
  await menu.getByRole('button', { name: 'Zur Playlist hinzufügen' }).click()
  await expect(entries).toHaveCount(entriesBefore + 1)
  await closeSettings(page)
}

export function scoreboardOf(page: Page) {
  return page.getByRole('region', { name: 'Punktestand' })
}

export function roundStartBandOf(page: Page) {
  return page.getByTestId('round-start-band')
}
