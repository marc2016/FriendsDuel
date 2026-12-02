import { expect, test, type Browser, type Page } from '@playwright/test'
import {
  addTestRound,
  closeOpenDevices,
  followInvitation,
  joinRoom,
  openRoom,
  phone,
  playersIn,
  roomCode,
  scoreboardOf,
} from '../e2e/lobby'
import { SITE_ADMIN_SECRET } from '../e2e/siteAdminSecret'
import { addressOfWeb, compose, recreateWebWithNewAddress, signInFromAnotherDevice } from './stack'

test.afterEach(closeOpenDevices)

async function startEveningOfAnnaAndBen(browser: Browser) {
  const anna = await phone(browser)
  const ben = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  const code = await roomCode(anna).textContent()
  await addTestRound(anna, 30)
  await anna.getByRole('button', { name: 'Abend starten' }).click()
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
  await page.getByRole('button', { name: 'Anmelden' }).click()

  await expect(page.getByRole('heading', { name: 'Räume' })).toBeVisible()
}

test('two browsers play an evening over the one address, and the room survives a restart of the server container', async ({
  browser,
}) => {
  const { anna, ben, code } = await startEveningOfAnnaAndBen(browser)

  compose('restart', 'server')

  for (const page of [anna, ben]) {
    await expect(page.getByText('Das Spiel ist angehalten.')).toBeVisible({ timeout: 60_000 })
    await expect(page.getByText('Runde 1 von 1', { exact: true })).toBeVisible()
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
  await expect(anna.getByRole('timer', { name: 'Restzeit' })).toHaveText(/^1[0-5] s$/)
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

  await expect(async () => {
    await anna.getByRole('button', { name: 'Fortsetzen' }).click({ timeout: 1_000 })
    await expect(ben.getByText('Das Spiel ist angehalten.')).toBeHidden({ timeout: 1_000 })
  }).toPass({ timeout: 60_000 })
  for (const page of [anna, ben]) {
    await expect(page.getByText('Runde 1 von 1', { exact: true })).toBeVisible()
    await expect(scoreboardOf(page)).toHaveText(/Rot\s*0.*Blau\s*0/)
  }
  await ben.getByRole('button', { name: 'Buzzer' }).click()
  for (const page of [anna, ben]) {
    await expect(page.getByRole('heading', { name: 'Blau gewinnt' })).toBeVisible()
  }
})
