import { expect, test, type Page } from '@playwright/test'
import {
  closeOpenDevices,
  closeSettings,
  device,
  entrySettingsOf,
  followInvitation,
  joinRoom,
  openRoom,
  openSettings,
  playersIn,
  scoreboardOf,
  showSettingsSection,
  startEvening,
  watchOn,
} from './lobby'

test.afterEach(closeOpenDevices)

const TELEVISION = { viewport: { width: 1920, height: 1080 } }
const PHONE = { viewport: { width: 390, height: 844 } }
const SHOTS = process.env.COLOUR_SEQUENCE_SHOTS

async function shot(page: Page, name: string) {
  if (SHOTS) {
    await page.screenshot({ path: `${SHOTS}/${name}.png` })
  }
}

declare global {
  interface Window {
    /** Per length of the sequence, the field the TV lit at each step. */
    seenSteps?: Record<number, Record<number, string>>
  }
}

/** The TV notes every lit field together with the step its line names. */
async function noteLitFields(screen: Page) {
  await screen.evaluate(() => {
    window.seenSteps = {}
    setInterval(() => {
      const lit = document.querySelector('[aria-label$=" leuchtet"]')
      const line = document.body.innerText.match(/Farbe (\d+) von (\d+)/)
      if (lit && line) {
        const length = Number(line[2])
        window.seenSteps![length] ??= {}
        window.seenSteps![length][Number(line[1])] = lit
          .getAttribute('aria-label')!
          .replace(' leuchtet', '')
      }
    }, 20)
  })
}

async function sequenceOf(screen: Page, length: number) {
  await expect
    .poll(() => screen.evaluate((n) => Object.keys(window.seenSteps?.[n] ?? {}).length, length), {
      timeout: 20_000,
    })
    .toBe(length)
  const steps = await screen.evaluate((n) => window.seenSteps![n], length)
  return Array.from({ length }, (_, index) => steps[index + 1])
}

async function tapAll(phone: Page, pads: string[]) {
  for (const pad of pads) {
    await phone.getByRole('button', { name: pad }).dispatchEvent('pointerdown')
    await phone.waitForTimeout(150)
  }
}

function otherThan(pad: string) {
  return pad === 'Rot (Dreieck)' ? 'Blau (Quadrat)' : 'Rot (Dreieck)'
}

// The game itself takes about 25 seconds.
test.setTimeout(60_000)

test('two phones repeat the growing sequence the TV shows, and the team of the last player in wins', async ({
  browser,
}) => {
  const anna = await (await device(browser, PHONE)).newPage()
  const ben = await (await device(browser, PHONE)).newPage()
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await watchOn(screen, anna)

  const menu = await openSettings(anna, 'Playlist')
  await menu.getByRole('button', { name: 'Farbfolge hinzufügen' }).click()
  const round = await entrySettingsOf(anna, 0)
  await round.getByLabel('Startlänge').fill('2')
  await round.getByLabel('Höchstlänge').fill('3')
  await expect(
    (await showSettingsSection(anna, 'Playlist')).getByRole('listitem').first(),
  ).toContainText('2 bis 3 Farben · 20 Punkte')
  await closeSettings(anna)
  await noteLitFields(screen)

  await startEvening(anna)

  // Both fields are lit for half a second only, which the growing pauses of an `expect` can miss.
  const lit = screen.waitForFunction(() => document.querySelector('[aria-label$=" leuchtet"]'))
  const roundView = screen.getByTestId('round-view')
  await expect(roundView.getByText('Folge · 2 Farben')).toBeVisible({ timeout: 15_000 })
  await expect(anna.getByRole('button', { name: 'Rot (Dreieck)' })).toBeVisible()
  await lit
  await shot(screen, 'tv-colour-sequence')
  const first = await sequenceOf(screen, 2)
  await expect(roundView.getByText('Jetzt nachtippen')).toBeVisible()
  await expect(anna.getByText('0 von 2 richtig')).toBeVisible()
  await tapAll(anna, first)
  // Only until Ben is through too: then the pass ends and the headline moves on.
  await expect(anna.getByText('Geschafft – warte auf die anderen')).toBeVisible()
  await tapAll(ben, first)

  await expect(roundView.getByText('Folge · 3 Farben')).toBeVisible({ timeout: 10_000 })
  const second = await sequenceOf(screen, 3)
  expect(second.slice(0, 2)).toEqual(first)
  await expect(anna.getByText('0 von 3 richtig')).toBeVisible()
  await tapAll(anna, second.slice(0, 2))
  await shot(anna, 'phone-colour-sequence')
  await tapAll(anna, second.slice(2))
  await tapAll(ben, [otherThan(second[0])])

  await expect(ben.getByText('Raus bei 3 – schau zu')).toBeVisible()
  await expect(roundView.getByRole('region', { name: 'Ergebnis' })).toHaveText('Team Rot gewinnt')
  await expect(anna.getByRole('region', { name: 'Ergebnis' })).toHaveText('Team Rot gewinnt')
  await shot(screen, 'tv-colour-sequence-result')
  await expect(scoreboardOf(anna).getByRole('group', { name: 'Rot 20' })).toBeVisible({
    timeout: 15_000,
  })
})
