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

export async function addTestRound(page: Page, points: number) {
  await page.getByLabel('Rundentyp').selectOption({ label: 'Testrunde' })
  await page.getByLabel('Punkte').fill(String(points))
  await page.getByRole('button', { name: 'Zur Playlist hinzufügen' }).click()
}

export function scoreboardOf(page: Page) {
  return page.getByRole('region', { name: 'Punktestand' })
}

export function roundStartBandOf(page: Page) {
  return page.getByTestId('round-start-band')
}
