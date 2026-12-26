import { expect, test, type Browser, type Page } from '@playwright/test'
import { FAKE_MOVIES } from '../e2e/fakeTmdb'
import {
  addPosterRound,
  addTestRound,
  closeOpenDevices,
  followInvitation,
  joinRoom,
  openRoom,
  phone,
  playersIn,
  roomCode,
  scoreboardOf,
  startEvening,
  switchHelpOff,
} from '../e2e/lobby'
import { SITE_ADMIN_SECRET } from '../e2e/siteAdminSecret'
import { addressOfWeb, compose, recreateWebWithNewAddress, signInFromAnotherDevice } from './stack'

test.afterEach(closeOpenDevices)

async function seatAnnaAndBen(browser: Browser) {
  const anna = await phone(browser)
  const ben = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  return { anna, ben }
}

async function startEveningOfAnnaAndBen(browser: Browser) {
  const { anna, ben } = await seatAnnaAndBen(browser)
  const code = await roomCode(anna).textContent()
  await addTestRound(anna, 30)
  await startEvening(anna)
  for (const page of [anna, ben]) {
    await expect(page.getByText('Runde 1 von 1', { exact: true })).toBeVisible()
  }
  return { anna, ben, code }
}

async function expectALockOfAnotherDeviceToLeaveThisOneOut(page: Page) {
  const elsewhere = signInFromAnotherDevice([
    ...Array(5).fill('Sesam schließe dich'),
    SITE_ADMIN_SECRET,
  ])
  expect(elsewhere.at(-1)).toBe('Zu viele Fehlversuche. Versuche es in 5 Minuten noch einmal.')
  await page.goto('/admin')
  await page.getByLabel('Geheimnis').fill(SITE_ADMIN_SECRET)
  await page.getByRole('button', { name: 'Anmelden', exact: true }).click()

  await expect(page.getByRole('heading', { name: 'Räume' })).toBeVisible()
}

test('two browsers play an evening over the one address, and the room survives a restart of the server container', async ({
  browser,
}) => {
  const { anna, ben, code } = await startEveningOfAnnaAndBen(browser)

  compose('restart', 'server')

  for (const page of [anna, ben]) {
    await expect(page.getByText('Das Spiel ist angehalten.')).toBeVisible({ timeout: 60_000 })
    await expect(page.getByTestId('break-strip')).toContainText('Runde 1 von 1')
  }
  await anna.getByRole('button', { name: 'Fortsetzen' }).click()
  await ben.getByRole('button', { name: 'Buzzer' }).click()
  for (const page of [anna, ben]) {
    await expect(page.getByRole('heading', { name: 'Blau gewinnt' })).toBeVisible()
    await expect(scoreboardOf(page)).toHaveText(/Rot\s*0.*Blau\s*30/)
  }
  await anna.getByRole('button', { name: 'Zurück in die Lobby' }).click()
  await expect(roomCode(ben)).toHaveText(code!)
})

test('a round running when the server container restarts keeps the remaining time from the moment of the restart', async ({
  browser,
}) => {
  const { anna } = await startEveningOfAnnaAndBen(browser)
  await expect(anna.getByRole('timer', { name: 'Restzeit' })).toHaveText('15 s', {
    timeout: 10_000,
  })

  compose('restart', 'server')

  await expect(anna.getByText('Das Spiel ist angehalten.')).toBeVisible({ timeout: 60_000 })
  await expect(anna.getByTestId('break-strip')).toHaveText(/noch 1[0-5] s$/)
})

test('after failed sign-ins through the web container only the device that caused them is locked', async ({
  page,
}) => {
  await expectALockOfAnotherDeviceToLeaveThisOneOut(page)
})

test('after the web container is recreated with a new address a lock still hits only the device that caused it', async ({
  page,
}) => {
  signInFromAnotherDevice([SITE_ADMIN_SECRET])
  const addressBefore = addressOfWeb()

  recreateWebWithNewAddress()

  expect(addressOfWeb()).not.toBe(addressBefore)

  await expectALockOfAnotherDeviceToLeaveThisOneOut(page)
})

test('after a restart of only the web container the phones are back in the same game by themselves', async ({
  browser,
}) => {
  const { anna, ben } = await startEveningOfAnnaAndBen(browser)

  compose('restart', 'web')

  // Whoever is back first sees which team is still missing.
  for (const page of [anna, ben]) {
    await expect(page.getByText(/^Das Spiel ist angehalten/)).toBeVisible({ timeout: 60_000 })
  }
  await anna.getByRole('button', { name: 'Fortsetzen' }).click()
  for (const page of [anna, ben]) {
    await expect(page.getByText('Runde 1 von 1', { exact: true })).toBeVisible()
    await expect(scoreboardOf(page)).toHaveText(/Rot\s*0.*Blau\s*0/)
  }
  await ben.getByRole('button', { name: 'Buzzer' }).click()
  for (const page of [anna, ben]) {
    await expect(page.getByRole('heading', { name: 'Blau gewinnt' })).toBeVisible()
  }
})

test('the app is delivered with headers that lock out foreign content, and needs none itself', async ({
  page,
  request,
}) => {
  for (const address of ['/', '/r/ABCDE', '/favicon.svg']) {
    const headers = (await request.get(address)).headers()
    expect(headers['content-security-policy']).toContain("frame-ancestors 'none'")
    expect(headers['x-content-type-options']).toBe('nosniff')
    expect(headers['referrer-policy']).toBe('same-origin')
    // Players speak their answers into the phone.
    expect(headers['permissions-policy']).toContain('microphone=(self)')
  }
  const refused: string[] = []
  page.on('console', (message) => {
    if (message.text().includes('Content Security Policy')) refused.push(message.text())
  })

  await openRoom(page, 'Anna', 'Rot')

  await expect(playersIn(page, 'Rot')).toHaveText(['Anna'])
  expect(refused).toEqual([])
})

test('two browsers play a poster over the one address until it resolves unsolved, with the poster images coming from the web container', async ({
  browser,
  request,
}) => {
  const { anna, ben } = await seatAnnaAndBen(browser)
  await addPosterRound(anna, { posterCount: 1, secondsUntilSharp: 10 })
  await switchHelpOff(anna, 0)

  await startEvening(anna)

  const poster = anna.getByRole('img', { name: 'Plakat 1 von 1' })
  await expect(poster).toBeVisible()
  await expect
    .poll(() => poster.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0)
  const address = (await poster.getAttribute('src'))!
  expect(address).toMatch(/^\/poster-images\//)
  const image = await request.get(address)
  expect(image.status()).toBe(200)
  expect(image.headers()['content-type']).toBe('image/jpeg')

  const titles = FAKE_MOVIES.map((movie) => movie.title)
  for (const page of [anna, ben]) {
    await expect(page.getByRole('heading', { name: new RegExp(titles.join('|')) })).toBeVisible({
      timeout: 25_000,
    })
  }
  // The solution and then the standings stay for a while, here at their real pace.
  for (const page of [anna, ben]) {
    await expect(page.getByRole('heading', { name: 'Unentschieden' })).toBeVisible({
      timeout: 20_000,
    })
    await expect(scoreboardOf(page)).toHaveText(/Rot\s*0.*Blau\s*0/)
  }
})
