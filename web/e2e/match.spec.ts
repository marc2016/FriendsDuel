import { expect, test, type Page } from '@playwright/test'
import { closeOpenDevices, followInvitation, joinRoom, openRoom, phone, playersIn } from './lobby'

test.afterEach(closeOpenDevices)

async function addTestRound(page: Page, points: number) {
  await page.getByLabel('Rundentyp').selectOption({ label: 'Testrunde' })
  await page.getByLabel('Punkte').fill(String(points))
  await page.getByRole('button', { name: 'Zur Playlist hinzufügen' }).click()
}

function scoreboardOf(page: Page) {
  return page.getByRole('region', { name: 'Punktestand' })
}

test('two phones in different teams play an evening of one test round up to the winner', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await addTestRound(anna, 30)

  await anna.getByRole('button', { name: 'Abend starten' }).click()

  for (const page of [anna, ben]) {
    await expect(page.getByText('Runde 1 von 1')).toBeVisible()
    await expect(scoreboardOf(page)).toHaveText(/Rot\s*0.*Blau\s*0/)
  }

  await ben.getByRole('button', { name: 'Buzzer' }).click()

  for (const page of [anna, ben]) {
    await expect(page.getByRole('heading', { name: 'Blau gewinnt' })).toBeVisible()
    await expect(scoreboardOf(page)).toHaveText(/Rot\s*0.*Blau\s*30/)
    await expect(page.getByText('Ben war zuerst')).toBeVisible()
  }
})

test('the room admin sees what is missing when the evening cannot start yet', async ({
  browser,
}) => {
  const anna = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')

  await anna.getByRole('button', { name: 'Abend starten' }).click()
  await expect(anna.getByRole('alert')).toHaveText('Für den Abend ist mindestens eine Runde nötig.')

  await addTestRound(anna, 30)
  await anna.getByRole('button', { name: 'Abend starten' }).click()
  await expect(anna.getByRole('alert')).toHaveText(
    'Team Blau braucht noch einen verbundenen Spieler.',
  )
  await expect(anna.getByRole('region', { name: 'Playlist' })).toBeVisible()
})

function timeBarOf(page: Page) {
  return page.getByRole('progressbar', { name: 'Zeitbalken' })
}

async function remainingSecondsOn(page: Page) {
  return Number.parseInt((await page.getByRole('timer', { name: 'Restzeit' }).textContent())!)
}

test('a phone whose clock is minutes off shows the same remaining time as another', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  await ben.clock.install({ time: Date.now() + 7 * 60_000 })
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await addTestRound(anna, 30)

  await anna.getByRole('button', { name: 'Abend starten' }).click()
  await expect(ben.getByRole('timer', { name: 'Restzeit' })).toBeVisible()
  await expect(anna.getByRole('timer', { name: 'Restzeit' })).toBeVisible()

  const onAnna = await remainingSecondsOn(anna)
  const onBen = await remainingSecondsOn(ben)
  expect(onAnna).toBeGreaterThan(10)
  expect(Math.abs(onAnna - onBen)).toBeLessThanOrEqual(1)
  const barOnAnna = Number(await timeBarOf(anna).getAttribute('aria-valuenow'))
  const barOnBen = Number(await timeBarOf(ben).getAttribute('aria-valuenow'))
  expect(barOnAnna).toBeGreaterThan(50)
  expect(Math.abs(barOnAnna - barOnBen)).toBeLessThanOrEqual(5)
})

async function expectNoHorizontalScrolling(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(overflow).toBe(0)
}

test('the game frame fits a 360 × 640 phone and shows the same state without motion when the system switches animations off', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser, { reducedMotion: 'reduce' })
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Maximilian-Alexander', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Maximilian-Alexander'])
  await addTestRound(anna, 30)

  await anna.getByRole('button', { name: 'Abend starten' }).click()

  for (const page of [anna, ben]) {
    await expect(scoreboardOf(page)).toBeInViewport()
    await expect(page.getByText('Runde 1 von 1')).toBeInViewport()
    await expect(page.getByRole('timer', { name: 'Restzeit' })).toBeInViewport()
    await expect(page.getByRole('progressbar', { name: 'Zeitbalken' })).toBeInViewport()
    await expect(page.getByText('Am Zug: alle')).toBeInViewport()
    await expect(page.getByRole('button', { name: 'Buzzer' })).toBeInViewport()
    await expectNoHorizontalScrolling(page)
  }

  await anna.getByRole('button', { name: 'Buzzer' }).click()

  for (const page of [anna, ben]) {
    await expect(scoreboardOf(page)).toHaveText(/Rot\s*30.*Blau\s*0/)
    await expect(page.getByText('Anna war zuerst')).toBeVisible()
    await expectNoHorizontalScrolling(page)
  }
  await expect(scoreboardOf(anna).getByText('30')).toHaveCSS('animation-name', 'pop')
  await expect(anna.getByText('Anna war zuerst')).toHaveCSS('animation-name', 'pop')
  await expect(scoreboardOf(ben).getByText('30')).toHaveCSS('animation-name', 'none')
  await expect(ben.getByText('Anna war zuerst')).toHaveCSS('animation-name', 'none')
})

test('a phone that reloads the result shows the same result without replaying the show moments', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await addTestRound(anna, 30)
  await anna.getByRole('button', { name: 'Abend starten' }).click()
  await anna.getByRole('button', { name: 'Buzzer' }).click()
  await expect(scoreboardOf(anna).getByText('30')).toHaveCSS('animation-name', 'pop')

  await anna.reload()

  await expect(anna.getByRole('heading', { name: 'Rot gewinnt' })).toBeVisible()
  await expect(scoreboardOf(anna)).toHaveText(/Rot\s*30.*Blau\s*0/)
  await expect(scoreboardOf(anna).getByText('30')).toHaveCSS('animation-name', 'none')
  await expect(anna.getByText('Anna war zuerst')).toHaveCSS('animation-name', 'none')
})
