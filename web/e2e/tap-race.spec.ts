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
const SHOTS = process.env.TAP_RACE_SHOTS

async function shot(page: Page, name: string) {
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` })
}

async function addTapRace(page: Page, mode: 'Jeder für sich' | 'Team-Staffel', heats: number) {
  const menu = await openSettings(page, 'Playlist')
  const entries = menu.getByRole('listitem')
  const position = await entries.count()
  await menu.getByRole('button', { name: 'Tipp-Rennen hinzufügen' }).click()
  await expect(entries).toHaveCount(position + 1)
  const round = await entrySettingsOf(page, position)
  await round.getByLabel('Ablauf').selectOption({ label: mode })
  await round.getByLabel('Läufe').fill(String(heats))
  await expect(
    (await showSettingsSection(page, 'Playlist')).getByRole('listitem').nth(position),
  ).toContainText(`${heats === 1 ? '1 Lauf' : `${heats} Läufe`} · ${mode} · 20 Punkte`)
  await closeSettings(page)
}

/**
 * Presses the button `count` times, one press about every 80 ms as a fast human would, inside the
 * page. A press missed while the browser is busy is skipped, not caught up in a burst.
 */
async function tap(page: Page, count: number) {
  await page.getByRole('button', { name: 'TIPP!' }).evaluate(async (button, times) => {
    for (let i = 0; i < times && !(button as HTMLButtonElement).disabled; i++) {
      button.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }))
      await new Promise((resolve) => setTimeout(resolve, 80))
    }
  }, count)
}

test('alone: Anna taps into the finish first, the main screen shows the lanes, and Rot gets the points', async ({
  browser,
}) => {
  test.setTimeout(120_000)
  const anna = await (await device(browser)).newPage()
  const ben = await (await device(browser)).newPage()
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await watchOn(screen, anna)
  await addTapRace(anna, 'Jeder für sich', 1)
  await startEvening(anna)
  await expect(anna.getByRole('button', { name: 'TIPP!' })).toBeEnabled({ timeout: 15_000 })
  const lanes = screen.getByRole('list', { name: 'Bahnen' }).getByRole('listitem')
  await expect(lanes).toHaveCount(2)
  await expect(screen.getByText(/Tippen, so schnell du kannst/)).toBeVisible()

  // A busy test browser may not reach the finish in 15 seconds; ahead of Ben, Anna wins either way.
  if (SHOTS) {
    await Promise.all([tap(anna, 50), tap(ben, 20)])
    await shot(screen, 'tv-tap-race')
    await shot(anna, 'phone-tap-race')
  }
  // Checked while Anna still taps: the result takes the place of the lanes and the taps.
  const bensRun = async () => {
    if (!SHOTS) await tap(ben, 20)
    await expect(lanes.filter({ hasText: 'Ben' })).toHaveAccessibleName(/Ben: 20 von 120 Tipps/)
    await expect(anna.getByText(/^Tipps \d+\/120/)).not.toHaveText('Tipps 0/120')
  }
  await Promise.all([tap(anna, 120), bensRun()])

  await expect(screen.getByRole('region', { name: 'Ergebnis Lauf 1' })).toContainText(
    '1. Anna+20',
    { timeout: 20_000 },
  )
  await shot(screen, 'tv-tap-race-result')
  await expect(scoreboardOf(anna)).toContainText('20', { timeout: 30_000 })
})

test('in the relay only the runner taps, and the next takes over at the change', async ({
  browser,
}) => {
  test.setTimeout(120_000)
  const anna = await (await device(browser)).newPage()
  const ben = await (await device(browser)).newPage()
  const carla = await (await device(browser)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Rot')
  await followInvitation(carla, anna)
  await joinRoom(carla, 'Carla', 'Blau')
  await expect(playersIn(anna, 'Rot')).toHaveText(['Anna', 'Ben'])
  await addTapRace(anna, 'Team-Staffel', 1)

  await startEvening(anna)
  await expect(anna.getByRole('button', { name: 'TIPP!' })).toBeEnabled({ timeout: 15_000 })
  await expect(ben.getByText('Anna läuft – du bist als Nächster dran')).toBeVisible()
  await expect(ben.getByRole('button', { name: 'TIPP!' })).toBeDisabled()

  // More than the 60 of her leg: a report held up by a busy test browser may lose a few, and
  // Anna's button locks at the change anyway.
  await tap(anna, 90)
  // On a slow machine the reports of the taps still arrive a while after the last one.
  await expect(anna.getByText('Tipps 60/120')).toBeVisible({ timeout: 30_000 })

  await expect(ben.getByRole('button', { name: 'TIPP!' })).toBeEnabled()
  await expect(anna.getByRole('button', { name: 'TIPP!' })).toBeDisabled()
  await shot(ben, 'phone-tap-race-relay')
})
