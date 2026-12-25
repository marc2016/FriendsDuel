import { expect, test, type Page } from '@playwright/test'
import {
  addTestRound,
  closeOpenDevices,
  followInvitation,
  joinRoom,
  openRoom,
  phone,
  playersIn,
  roundStartBandOf,
  scoreboardOf,
  startEvening,
} from './lobby'

test.afterEach(closeOpenDevices)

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

  await startEvening(anna)

  for (const page of [anna, ben]) {
    await expect(page.getByText('Runde 1 von 1', { exact: true })).toBeVisible()
    await expect(scoreboardOf(page)).toHaveText(/Rot\s*0.*Blau\s*0/)
  }

  await ben.getByRole('button', { name: 'Buzzer' }).click()

  for (const page of [anna, ben]) {
    await expect(page.getByRole('heading', { name: 'Blau gewinnt' })).toBeVisible()
    await expect(scoreboardOf(page)).toHaveText(/Rot\s*0.*Blau\s*30/)
    // The result shows the evening, not what the last round left behind.
    await expect(page.getByText('Ben war zuerst')).toHaveCount(0)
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

  await startEvening(anna)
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

  await startEvening(anna)

  // The name of the game and the number of the round pop in together.
  await expect(anna.getByText('Runde 1 von 1', { exact: true }).locator('..')).toHaveCSS(
    'animation-name',
    'pop',
  )
  await expect(ben.getByText('Runde 1 von 1', { exact: true }).locator('..')).toHaveCSS(
    'animation-name',
    'none',
  )
  for (const page of [anna, ben]) {
    await expect(scoreboardOf(page)).toBeInViewport()
    await expect(page.getByText('Runde 1 von 1', { exact: true })).toBeInViewport()
    await expect(page.getByRole('timer', { name: 'Restzeit' })).toBeInViewport()
    await expect(page.getByRole('progressbar', { name: 'Zeitbalken' })).toBeInViewport()
    await expect(page.getByText('Am Zug: alle')).toBeInViewport()
    await expect(page.getByRole('button', { name: 'Buzzer' })).toBeInViewport()
    await expectNoHorizontalScrolling(page)
  }

  await anna.getByRole('button', { name: 'Buzzer' }).click()

  for (const page of [anna, ben]) {
    await expect(scoreboardOf(page)).toHaveText(/Rot\s*30.*Blau\s*0/)
    await expectNoHorizontalScrolling(page)
  }
  await expect(scoreboardOf(anna).getByText('30')).toHaveCSS('animation-name', 'pop')
  await expect(scoreboardOf(ben).getByText('30')).toHaveCSS('animation-name', 'none')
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
  await startEvening(anna)
  await anna.getByRole('button', { name: 'Buzzer' }).click()
  await expect(scoreboardOf(anna).getByText('30')).toHaveCSS('animation-name', 'pop')

  await anna.reload()

  await expect(anna.getByRole('heading', { name: 'Rot gewinnt' })).toBeVisible()
  await expect(scoreboardOf(anna)).toHaveText(/Rot\s*30.*Blau\s*0/)
  await expect(scoreboardOf(anna).getByText('30')).toHaveCSS('animation-name', 'none')
  await expect(anna.getByTestId('shockwave')).toHaveCount(0)
  await expect(anna.getByTestId('confetti')).toHaveCount(0)
})

test('a new round is announced by a band with a countdown while the buzzer stays usable, and not again after a reload', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await addTestRound(anna, 10)
  await addTestRound(anna, 20)

  // Watched from before the start on, because the band stands for two seconds only.
  await Promise.all([
    ...[anna, ben].map((page) =>
      expect(
        roundStartBandOf(page)
          .filter({ hasText: 'RUNDE 1 von 2' })
          .filter({ has: page.getByTestId('countdown') }),
      ).toBeVisible({ timeout: 30_000 }),
    ),
    startEvening(anna),
  ])
  await ben.getByRole('button', { name: 'Buzzer' }).click()
  await expect(anna.getByRole('region', { name: 'Als Nächstes' })).toBeVisible()
  await Promise.all([
    expect(roundStartBandOf(anna)).toHaveText(/RUNDE 2 von 2/, { timeout: 30_000 }),
    anna.getByRole('button', { name: 'Nächste Runde starten' }).click(),
  ])

  await anna.reload()

  // Red has nobody but Anna, so that the evening pauses as soon as her page is gone.
  await anna.getByRole('button', { name: 'Fortsetzen' }).click()
  await expect(anna.getByText('Runde 2 von 2', { exact: true })).toBeVisible()
  // Not a wait for the band: a reloaded page joins the round after its start and must not show it.
  await expect(roundStartBandOf(anna)).toHaveCount(0)
})

function centreOf(box: { x: number; y: number; width: number; height: number }) {
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}

type RecordingWindow = Window & { scoreOfBlau: [string, string][] }

// Records every value the digits of team Blau show, together with the accessible value of the
// board, across the pages of the phases of the evening.
async function recordScoreOfBlau(page: Page) {
  await page.evaluate(() => {
    const record: [string, string][] = []
    ;(window as unknown as RecordingWindow).scoreOfBlau = record
    new MutationObserver(() => {
      const blau = document.querySelector(
        '[aria-label="Punktestand"] [role="group"][aria-label^="Blau"]',
      )
      if (blau) {
        record.push([
          blau.getAttribute('aria-label')!,
          blau.querySelector('.show-number')!.textContent!,
        ])
      }
    }).observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
    })
  })
}

type ShockwaveWindow = Window & {
  shockwaveBox?: {
    x: number
    y: number
    width: number
    height: number
    animationName: string
    animationDuration: string
  }
}

// Remembers where and how the shockwave appears the moment it is added, because it is gone a second later.
async function recordShockwaveBox(page: Page) {
  await page.evaluate(() => {
    new MutationObserver((_, observer) => {
      const shockwave = document.querySelector('[data-testid="shockwave"]')
      if (shockwave) {
        const { x, y, width, height } = shockwave.getBoundingClientRect()
        const { animationName, animationDuration } = getComputedStyle(shockwave)
        ;(window as unknown as ShockwaveWindow).shockwaveBox = {
          x,
          y,
          width,
          height,
          animationName,
          animationDuration,
        }
        observer.disconnect()
      }
    }).observe(document.body, { subtree: true, childList: true })
  })
}

async function recordedShockwaveBox(page: Page) {
  await expect
    .poll(() => page.evaluate(() => (window as unknown as ShockwaveWindow).shockwaveBox))
    .toBeDefined()
  return (await page.evaluate(() => (window as unknown as ShockwaveWindow).shockwaveBox))!
}

async function recordedScoreOfBlau(page: Page) {
  return page.evaluate(() => (window as unknown as RecordingWindow).scoreOfBlau)
}

test('a buzz sends a shockwave out of the buzzer, lets the edge glow in the team colour and counts the score up from where it stood, and without animations only the edge glows and the score jumps', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser, { reducedMotion: 'reduce' })
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await addTestRound(anna, 10)
  await addTestRound(anna, 20)
  await startEvening(anna)
  await ben.getByRole('button', { name: 'Buzzer' }).click()
  await anna.getByRole('button', { name: 'Nächste Runde starten' }).click()
  for (const page of [anna, ben]) {
    await expect(scoreboardOf(page)).toHaveText(/Rot\s*0.*Blau\s*10/)
    await expect(page.getByRole('button', { name: 'Buzzer' })).toBeVisible()
    await recordScoreOfBlau(page)
  }
  const buzzerOfAnna = (await anna.getByRole('button', { name: 'Buzzer' }).boundingBox())!
  await recordShockwaveBox(anna)

  await ben.getByRole('button', { name: 'Buzzer' }).click()

  const shockwave = await recordedShockwaveBox(anna)
  expect(shockwave.animationName).toBe('shockwave')
  expect(shockwave.animationDuration).toBe('1s')
  expect(centreOf(shockwave).x).toBeCloseTo(centreOf(buzzerOfAnna).x, -1)
  expect(centreOf(shockwave).y).toBeCloseTo(centreOf(buzzerOfAnna).y, -1)
  await expect(anna.getByTestId('edge-glow')).toBeVisible()
  await expect(ben.getByTestId('shockwave')).toBeHidden()
  await expect(ben.getByTestId('edge-glow')).toBeVisible()
  await expect(ben.getByTestId('edge-glow')).toHaveCSS('animation-name', 'none')
  for (const page of [anna, ben]) {
    await expect(scoreboardOf(page).getByRole('group', { name: 'Blau 30' })).toBeVisible()
    await expect(scoreboardOf(page)).toHaveText(/Rot\s*0.*Blau\s*30/)
  }
  const countedOnAnna = (await recordedScoreOfBlau(anna)).filter(([label]) => label === 'Blau 30')
  const digitsOnAnna = countedOnAnna.map(([, digits]) => Number(digits))
  expect(Math.min(...digitsOnAnna)).toBe(10)
  expect(digitsOnAnna.some((digits) => digits > 10 && digits < 30)).toBe(true)
  const digitsOnBen = (await recordedScoreOfBlau(ben)).map(([, digits]) => Number(digits))
  expect(digitsOnBen).toContain(30)
  expect(digitsOnBen.every((digits) => digits === 10 || digits === 30)).toBe(true)
})
