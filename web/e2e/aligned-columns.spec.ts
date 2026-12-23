import { expect, test, type Locator, type Page } from '@playwright/test'
import {
  addTestRound,
  closeOpenDevices,
  closeSettings,
  followInvitation,
  joinRoom,
  openRoom,
  openSettings,
  phone,
  playersIn,
  roundStartBandOf,
  scoreboardOf,
  settingsMenuOf,
  startEvening,
  watchOn,
} from './lobby'

test.afterEach(closeOpenDevices)

// Two columns side by side start and end on the same line, and what stands below each other shares
// its left and right edge (issue 208).
type Edge = 'top' | 'bottom' | 'left' | 'right'

async function edgeOf(element: Locator, edge: Edge) {
  const box = await element.boundingBox()
  // Between two renderings there may be no box for a moment; no number is in line with anything.
  if (!box) return NaN
  return { top: box.y, bottom: box.y + box.height, left: box.x, right: box.x + box.width }[edge]
}

async function expectInLine(edge: Edge, one: Locator, other: Locator) {
  await expect(one).toBeVisible()
  await expect(other).toBeVisible()
  await expect
    .poll(async () => Math.abs((await edgeOf(one, edge)) - (await edgeOf(other, edge))), {
      message: `${edge} edges of ${one} and ${other}`,
    })
    .toBeLessThanOrEqual(1)
}

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const form = (page: Page, name: string) => page.getByRole('form', { name, exact: true })
const region = (page: Page, name: string) => page.getByRole('region', { name, exact: true })
const deskOf = (page: Page, team: string) => region(page, `Team ${team}`).getByTestId('podium-desk')
const litPanelAround = (inner: Locator, page: Page) =>
  page.getByTestId('lit-panel').filter({ has: inner })

const SCREENS = {
  PC: { viewport: { width: 1440, height: 900 } },
  tablet: { viewport: { width: 820, height: 1180 } },
}

for (const [screen, options] of Object.entries(SCREENS)) {
  test(`the columns of every page stand in line on a ${screen}`, async ({ browser }) => {
    const anna = await phone(browser, options)
    const ben = await phone(browser, options)

    await anna.goto('/')
    await expectInLine('top', form(anna, 'Mit Code beitreten'), form(anna, 'Raum eröffnen'))
    await expectInLine('bottom', form(anna, 'Konto'), form(anna, 'Raum eröffnen'))

    await openRoom(anna, 'Anna', 'Rot')
    await followInvitation(ben, anna)
    await expectInLine('top', region(ben, 'Zuschauen'), form(ben, 'Beitreten'))
    await expectInLine('bottom', region(ben, 'Zuschauen'), form(ben, 'Beitreten'))
    await joinRoom(ben, 'Ben', 'Blau')
    await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
    await addTestRound(anna, 10)

    await expectInLine('bottom', deskOf(anna, 'Rot'), deskOf(anna, 'Blau'))
    const wall = anna.getByTestId('studio-wall')
    await expectInLine('left', wall, deskOf(anna, 'Rot'))
    await expectInLine('right', wall, deskOf(anna, 'Blau'))
    await expectInLine('left', wall, button(anna, 'Abend starten'))
    await expectInLine('right', wall, anna.locator('.footer-bar .room-invitation'))

    await button(anna, 'Abend starten').click()
    const card = region(anna, 'Als Nächstes')
    await expectInLine('bottom', deskOf(anna, 'Rot'), deskOf(anna, 'Blau'))
    await expectInLine('left', card, deskOf(anna, 'Rot'))
    await expectInLine('right', card, deskOf(anna, 'Blau'))
    await expectInLine('left', card, button(anna, 'Annehmen'))

    await button(anna, 'Nächste Runde starten').click()
    await expect(anna.getByText('Runde 1 von 1', { exact: true })).toBeVisible()
    await expect(roundStartBandOf(anna)).toHaveCount(0, { timeout: 10_000 })
    const scores = litPanelAround(scoreboardOf(anna), anna)
    await expectInLine('left', scores, deskOf(anna, 'Rot'))
    await expectInLine('right', scores, deskOf(anna, 'Rot'))
    await expectInLine(
      'left',
      anna.getByText('Testrunde', { exact: true }),
      button(anna, 'Anhalten'),
    )

    await button(anna, 'Runde überspringen').click()
    await expect(button(anna, 'Zurück in die Lobby')).toBeVisible()
    const result = region(anna, 'Ergebnis')
    await expectInLine('bottom', deskOf(anna, 'Rot'), deskOf(anna, 'Blau'))
    await expectInLine('left', result, deskOf(anna, 'Rot'))
    await expectInLine('right', result, deskOf(anna, 'Blau'))
    await expectInLine('left', result, button(anna, 'Zurück in die Lobby'))
  })
}

test('the settings of the evening fit a tablet and start in line with the menu', async ({
  browser,
}) => {
  const anna = await phone(browser, SCREENS.tablet)
  await openRoom(anna, 'Anna', 'Rot')
  const menu = await openSettings(anna, 'Raum')
  await expectInLine(
    'top',
    menu.getByRole('tab', { name: 'Raum', exact: true }),
    menu.getByRole('region', { name: 'Einladung', exact: true }),
  )
  await openSettingsTab(anna, 'Playlist')
  // Every game can be added; its card once reached beyond the dialog.
  await menu.getByRole('button', { name: 'Tabu hinzufügen' }).click()
  await expect(menu.getByRole('listitem')).toHaveCount(1)
  await closeSettings(anna)
})

test('the wall with the games on the TV ends where the bar below it ends', async ({ browser }) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  const tv = await phone(browser, { viewport: { width: 1600, height: 900 } })
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await watchOn(tv, anna)
  const menu = await openSettings(anna, 'Playlist')
  await menu.getByRole('button', { name: 'Stapelturm hinzufügen' }).click()
  await expect(menu.getByRole('listitem')).toHaveCount(1)
  await closeSettings(anna)
  await startEvening(anna)

  const bar = tv.getByTestId('round-footer')
  await expectInLine('left', tv.getByTestId('studio-wall'), bar)
  await expectInLine('right', tv.getByTestId('studio-wall'), bar)
  await expectInLine('top', region(tv, 'Turm Rot'), region(tv, 'Turm Blau'))
})

async function openSettingsTab(page: Page, name: string) {
  await settingsMenuOf(page).getByRole('tab', { name, exact: true }).click()
}
