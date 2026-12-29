import { expect, test, type Page } from '@playwright/test'
import {
  closeOpenDevices,
  closeSettings,
  device,
  followInvitation,
  joinRoom,
  openRoom,
  openSettings,
  phone,
  playersIn,
  playlistOf,
  watchOn,
  entrySettingsOf,
  startEvening,
} from './lobby'

test.afterEach(closeOpenDevices)

const TELEVISION = { viewport: { width: 1920, height: 1080 } }
const SHOTS = process.env.TOWER_DEFENSE_SHOTS

async function shot(page: Page, name: string) {
  if (SHOTS) {
    await page.screenshot({ path: `${SHOTS}/${name}.png` })
  }
}

async function addTowerDefense(page: Page, seconds: number, perPlayer = false) {
  const menu = await openSettings(page, 'Playlist')
  const entries = menu.getByRole('listitem')
  const position = await entries.count()
  await menu.getByRole('button', { name: 'Turmverteidigung hinzufügen' }).click()
  await expect(entries).toHaveCount(position + 1)
  await expect(entries.nth(position)).toContainText('3:00 Min · Teamfeld · 20 Punkte')
  const round = await entrySettingsOf(page, position)
  await round.getByLabel('Spieldauer (Sekunden)').fill(String(seconds))
  if (perPlayer) {
    await round.getByLabel('Spielfeld').selectOption({ label: 'Feld je Spieler' })
  }
  await closeSettings(page)
}

async function build(page: Page, kind: 'Kanone' | 'Barriere', place: string) {
  await page.getByRole('button', { name: new RegExp(`^${kind}`) }).click()
  await page.getByRole('button', { name: place, exact: true }).click()
  await page.getByRole('button', { name: /^Bauen/ }).click()
}

/** The two square fields stand side by side, so the width of the wall is their limit (issue 227). */
async function expectFieldsToFillTheWall(screen: Page) {
  const wall = (await screen.getByTestId('round-view').boundingBox())!
  for (const team of ['RED', 'BLUE']) {
    const field = (await screen.getByTestId(`field-team:${team}`).boundingBox())!
    expect(field.width).toBeGreaterThan(wall.width * 0.45)
    expect(field.height).toBeGreaterThan(wall.height * 0.55)
  }
  await expect(screen.getByText(/läuft zum Gegner$/)).toBeInViewport({ ratio: 1 })
}

test('two phones and a main screen play a minute of tower defense with team fields', async ({
  browser,
}) => {
  test.setTimeout(150_000)
  const anna = await phone(browser, { viewport: { width: 390, height: 844 } })
  const ben = await phone(browser, { viewport: { width: 390, height: 844 } })
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await addTowerDefense(anna, 60)
  await expect(playlistOf(ben).getByRole('listitem')).toHaveText([
    /Turmverteidigung.*1:00 Min · Teamfeld · 20 Punkte/,
  ])
  const screen = await (await device(browser, TELEVISION)).newPage()
  await watchOn(screen, anna)

  await startEvening(anna)

  const coins = anna.getByTestId('coins')
  await expect(coins).toHaveText(/^\d+$/)
  await build(anna, 'Barriere', 'Spalte 6, Reihe 5')
  await expect(anna.getByTestId('field-team:RED').getByRole('img')).toHaveAccessibleName(
    /1 Barrieren/,
  )

  await anna.getByRole('button', { name: /^Kanone/ }).click()
  await anna.getByRole('button', { name: 'Spalte 9, Reihe 3', exact: true }).click()
  await expect(anna.getByText(/^Kanone hier: Weg \+\d+ Pl/)).toBeVisible()
  await shot(anna, 'phone-build-preview')
  await anna.getByRole('button', { name: /^Bauen/ }).click()
  await expect(ben.getByTestId('field-team:RED').getByRole('img')).toHaveAccessibleName(
    /1 Kanonen, 1 Barrieren/,
  )

  await ben.getByRole('button', { name: /^Monster/ }).click()
  await anna.getByRole('button', { name: /^Monster/ }).click()
  await anna.getByRole('button', { name: /^Monster/ }).click()
  await expect(screen.getByTestId('field-team:BLUE').getByTestId('monster').first()).toBeVisible()
  await expectFieldsToFillTheWall(screen)
  await shot(screen, 'tv-team-fields')
  await shot(ben, 'phone-attack')

  await expect(screen.getByLabel('Durchbrüche: Rot 1, Blau 0')).toBeVisible({ timeout: 25_000 })
  await shot(screen, 'tv-breakthrough')

  await expect(anna.getByRole('status')).toHaveText(/Rot gewinnt \d : 0/, { timeout: 60_000 })
  await expect(screen.getByRole('status')).toHaveText(/Rot gewinnt \d : 0/)
  await expect(anna.getByRole('button', { name: /^Monster/ })).toHaveCount(0)
  await shot(screen, 'tv-final-whistle')
  await shot(anna, 'phone-final-whistle')
})

test('the main screen shows twelve own fields side by side without scrolling', async ({
  browser,
}) => {
  // Thirteen devices on one machine: in CI this takes between one and two and a half minutes.
  test.setTimeout(300_000)
  const names = [
    'Anna',
    'Ben',
    'Carla',
    'Dirk',
    'Emil',
    'Fritz',
    'Gina',
    'Hugo',
    'Ida',
    'Jan',
    'Kim',
    'Lea',
  ]
  const phones: Page[] = []
  for (const [index, name] of names.entries()) {
    const page = await phone(browser)
    if (index === 0) {
      await openRoom(page, name, 'Rot')
    } else {
      await followInvitation(page, phones[0])
      await joinRoom(page, name, index % 2 === 0 ? 'Rot' : 'Blau')
    }
    phones.push(page)
  }
  const [anna, ben] = phones
  await expect(playersIn(anna, 'Blau')).toHaveCount(6)
  await addTowerDefense(anna, 120, true)
  await expect(playlistOf(ben).getByRole('listitem')).toHaveText([
    /Turmverteidigung.*2:00 Min · Feld je Spieler · 20 Punkte/,
  ])
  const screen = await (await device(browser, TELEVISION)).newPage()
  await watchOn(screen, anna)

  await startEvening(anna)

  await build(ben, 'Barriere', 'Spalte 3, Reihe 5')
  await ben.getByRole('button', { name: /^Monster/ }).click()
  await anna.getByRole('button', { name: /^Monster/ }).click()
  await expect(screen.getByRole('img', { name: /^Feld von / })).toHaveCount(12)
  // The monster walks on and may be gone after the slower checks below, so it is looked for first.
  await expect(screen.getByTestId('field-player:Anna').getByTestId('monster')).toHaveCount(1)
  for (const name of names) {
    await expect(screen.getByTestId(`field-player:${name}`)).toBeInViewport({ ratio: 1 })
  }
  await expect(screen.getByTestId('field-player:Ben').getByRole('img')).toHaveAccessibleName(
    /1 Barrieren/,
  )
  const overflow = await screen.evaluate(() => ({
    down: document.documentElement.scrollHeight - document.documentElement.clientHeight,
    across: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  }))
  expect(overflow).toEqual({ down: 0, across: 0 })
  await shot(screen, 'tv-twelve-fields')
  await shot(ben, 'phone-own-field')
})
