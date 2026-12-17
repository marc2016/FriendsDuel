import { expect, test, type Browser, type Page } from '@playwright/test'
import { installFakeAudioContext, namesOf } from '../src/test/FakeAudioContext'
import {
  addSurveyBoard,
  addTestRound,
  chooseLook,
  closeOpenDevices,
  device,
  followInvitation,
  joinRoom,
  LOOK_IDS,
  type LookName,
  openRoom,
  phone,
  playersIn,
  roundStartBandPlayed,
  watchOn,
} from './lobby'

test.afterEach(closeOpenDevices)

const SHOW_MOMENTS: Record<string, string> = {
  'round start band': '[data-testid="round-start-band"]',
  'buzz shockwave': '[data-testid="shockwave"]',
  'buzz glow': '[data-testid="edge-glow"]',
  'answer flip': '[class*="animate-flip-in"]',
  confetti: '[data-testid="confetti"]',
}

type ShowRecord = { moments: string[]; firstBandMillis?: number; timeLimits: number[] }

function recordTheShow(moments: Record<string, string>) {
  const record: ShowRecord = { moments: [], timeLimits: [] }
  Object.assign(window, { showRecord: record })
  let bandSince: number | null = null
  let lastSeconds = 0
  new MutationObserver(() => {
    for (const [moment, selector] of Object.entries(moments)) {
      if (document.querySelector(selector) && !record.moments.includes(moment)) {
        record.moments.push(moment)
      }
    }
    const band = document.querySelector(moments['round start band'])
    if (band && bandSince === null) {
      bandSince = performance.now()
    } else if (!band && bandSince !== null) {
      record.firstBandMillis ??= performance.now() - bandSince
      bandSince = null
    }
    const timer = document.querySelector('[role="timer"]')
    const seconds = timer ? parseInt(timer.textContent!, 10) : 0
    if (seconds > lastSeconds) {
      record.timeLimits.push(seconds)
    }
    lastSeconds = seconds
  }).observe(document, { childList: true, subtree: true, characterData: true })
}

async function playTheSameEvening(browser: Browser, look: LookName) {
  const anna = await phone(browser)
  const ben = await phone(browser)
  const television = await device(browser, { viewport: { width: 1920, height: 1080 } })
  await television.addInitScript(installFakeAudioContext, { startsRunning: true })
  await television.addInitScript(recordTheShow, SHOW_MOMENTS)
  const screen = await television.newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await watchOn(screen, anna)
  await addSurveyBoard(anna, { questions: 1, boardSize: 3, stealEnabled: false })
  await addTestRound(anna, 30)
  await chooseLook(anna, look)
  await expect(screen.locator('html')).toHaveAttribute('data-look', LOOK_IDS[look])

  await anna.getByRole('button', { name: 'Abend starten' }).click()
  await roundStartBandPlayed({ number: 1, count: 2 }, { Fernseher: screen })
  await anna.getByRole('button', { name: 'Buzzer' }).click()
  await anna.getByLabel('Antwort', { exact: true }).fill('Zzzz Quatsch')
  await anna.getByRole('button', { name: 'Abschicken' }).click()
  await expect(screen.getByText('Anna: „Zzzz Quatsch“ – nicht auf dem Brett')).toBeVisible()
  const strikes = await screen.getByText(/^Strikes: \d$/).textContent()
  await anna.getByRole('button', { name: 'Doch richtig' }).click()
  await anna
    .getByRole('group', { name: 'Doch richtig' })
    .getByRole('button', { name: 'Platz 1' })
    .click()
  await expect(screen.getByText(/vom Raum-Admin anerkannt: Platz 1/)).toBeVisible()
  await anna.getByRole('button', { name: 'Runde überspringen' }).click()
  await anna.getByRole('button', { name: 'Nächste Runde starten' }).click()
  await roundStartBandPlayed({ number: 2, count: 2 }, { Fernseher: screen })
  await ben.getByRole('button', { name: 'Buzzer' }).click()
  await expect(screen.getByRole('heading', { name: 'Blau gewinnt' })).toBeVisible()
  await expect(screen.getByTestId('confetti')).toBeVisible()

  const scores = await scoreboardOfScreen(screen)
  const sounds = await soundsPlayedBy(screen)
  const { moments, firstBandMillis, timeLimits } = await screen.evaluate(
    () => (window as unknown as { showRecord: ShowRecord }).showRecord,
  )
  return {
    strikes,
    scores,
    sounds,
    moments,
    timeLimits,
    secondsOfTheFirstRoundStartBand: Math.round(firstBandMillis! / 500) / 2,
  }
}

async function scoreboardOfScreen(screen: Page) {
  await expect(screen.getByRole('group', { name: 'Blau 30' })).toBeVisible()
  return screen
    .getByRole('group', { name: /^(Rot|Blau) \d+$/ })
    .evaluateAll((groups) => groups.map((group) => group.getAttribute('aria-label')))
}

async function soundsPlayedBy(page: Page) {
  await expect
    .poll(async () => namesOf(await page.evaluate(() => window.playedSounds)))
    .toContain('fanfare')
  return namesOf(await page.evaluate(() => window.playedSounds))
}

test('two rooms that play the same evening, one in Primetime and one in Comic-Pop, see the same show moments with the same sounds, the same course, the same times and the same points', async ({
  browser,
}) => {
  test.setTimeout(120_000)

  const inPrimetime = await playTheSameEvening(browser, 'Primetime')
  const inComicPop = await playTheSameEvening(browser, 'Comic-Pop')

  expect(inPrimetime.moments).toEqual(Object.keys(SHOW_MOMENTS))
  expect(inPrimetime.secondsOfTheFirstRoundStartBand).toBe(2)
  expect(inPrimetime.timeLimits.length).toBeGreaterThanOrEqual(2)
  expect(inPrimetime.scores).toEqual(['Rot 0', 'Blau 30'])
  const { timeLimits: timeLimitsInComicPop, ...restInComicPop } = inComicPop
  const { timeLimits: timeLimitsInPrimetime, ...restInPrimetime } = inPrimetime
  expect(restInComicPop).toEqual(restInPrimetime)
  expect(timeLimitsInComicPop).toHaveLength(timeLimitsInPrimetime.length)
  timeLimitsInComicPop.forEach((seconds, round) => {
    // The first second shown depends on how late the television renders the round.
    expect(Math.abs(seconds - timeLimitsInPrimetime[round])).toBeLessThanOrEqual(1)
  })
})
