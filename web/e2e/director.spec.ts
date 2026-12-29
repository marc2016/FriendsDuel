import { expect, test, type Browser, type Page } from '@playwright/test'
import {
  closeOpenDevices,
  closeSettings,
  device,
  joinRoom,
  openSettings,
  phone,
  playersIn,
  pressInMenu,
  startEvening,
} from './lobby'

test.afterEach(closeOpenDevices)

const TELEVISION =
  'Mozilla/5.0 (SMART-TV; LINUX; Tizen 6.0) AppleWebKit/537.36 (KHTML, like Gecko) Version/6.0 TV Safari/537.36'

async function television(browser: Browser) {
  const context = await device(browser, {
    viewport: { width: 1920, height: 1080 },
    userAgent: TELEVISION,
  })
  return context.newPage()
}

async function twoPhonesJoin(browser: Browser, tv: Page) {
  const anna = await phone(browser)
  const ben = await phone(browser)
  const invitation = (await tv.locator('.invitation-address').textContent())!
  await anna.goto(invitation)
  await joinRoom(anna, 'Anna', 'Rot')
  await ben.goto(invitation)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(ben, 'Rot')).toHaveText(['Anna'])
  return { anna, ben }
}

test('the television opens a room, plans and runs the evening, and only the two phones play', async ({
  browser,
}) => {
  const tv = await television(browser)
  await tv.goto('/')
  await expect(tv.getByRole('checkbox', { name: 'Ich spiele selbst mit' })).not.toBeChecked()
  await tv.getByRole('button', { name: 'Raum eröffnen' }).click()
  await expect(tv.getByRole('main', { name: 'Zuschaueransicht' })).toBeVisible()
  const { anna, ben } = await twoPhonesJoin(browser, tv)

  const menu = await openSettings(tv, 'Playlist')
  await menu.getByRole('button', { name: 'Schätzduell hinzufügen' }).click()
  await expect(menu.getByRole('listitem')).toHaveCount(1)
  await closeSettings(tv)
  await expect(anna.getByRole('button', { name: 'Abend starten' })).toHaveCount(0)
  await startEvening(tv)

  for (const player of [anna, ben]) {
    await player.getByPlaceholder('Deine Schätzung').pressSequentially('100')
    await player.getByRole('button', { name: 'Abschicken' }).click()
  }
  await expect(tv.getByRole('figure', { name: 'Zahlenstrahl' })).toBeVisible()

  await tv.reload()
  await tv.getByRole('button', { name: 'Runde überspringen' }).click()
  await tv.getByRole('button', { name: 'Zurück in die Lobby' }).click()
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
})

test('a quick game is run from the television as well, and its admin can join in from the settings', async ({
  browser,
}) => {
  const tv = await television(browser)
  await tv.goto('/spiele/estimationDuel')
  await tv.getByRole('button', { name: 'Schnelles Spiel eröffnen' }).click()
  const { anna } = await twoPhonesJoin(browser, tv)

  const menu = await openSettings(tv, 'Raum')
  await menu.getByRole('checkbox', { name: 'Ich spiele selbst mit' }).click()
  await menu.getByLabel('Spitzname').fill('Cleo')
  await menu.getByRole('radio', { name: 'Rot' }).check()
  await menu.getByRole('button', { name: 'Mitspielen' }).click()
  await expect(playersIn(anna, 'Rot')).toHaveText(['Anna', 'Cleo'])

  await openSettings(tv, 'Raum')
  await tv.getByRole('checkbox', { name: 'Ich spiele selbst mit' }).click()
  await expect(playersIn(anna, 'Rot')).toHaveText(['Anna'])
  if (await tv.getByRole('dialog').isVisible()) await closeSettings(tv)

  await startEvening(tv)
  await expect(anna.getByPlaceholder('Deine Schätzung')).toBeVisible()
  await expect(tv.getByRole('button', { name: 'Anhalten' })).toBeVisible()

  // While the wall fills the screen, the buttons wait behind the crown in its corner.
  await tv.getByRole('button', { name: 'Vollbild' }).click()
  await pressInMenu(tv, 'Anhalten')
  await tv.getByRole('button', { name: 'Fortsetzen' }).click()
})
