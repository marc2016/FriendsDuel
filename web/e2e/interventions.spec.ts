import { expect, test, type Page } from '@playwright/test'
import {
  addTestRound,
  closeOpenDevices,
  followInvitation,
  joinRoom,
  openRoom,
  openSettings,
  phone,
  playersIn,
  scoreboardOf,
  startEvening,
  pressInMenu,
} from './lobby'

test.afterEach(closeOpenDevices)

const CONTROL_BAR = { name: 'Bedienleiste Raum-Admin' }

test('only the room admin has the control bar and pauses the evening for everyone', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await addTestRound(anna, 10)
  await startEvening(anna)
  await expect(ben.getByRole('button', { name: 'Buzzer' })).toBeVisible()

  await expect(ben.getByRole('region', CONTROL_BAR)).toHaveCount(0)
  await pressInMenu(anna, 'Anhalten')

  for (const page of [anna, ben]) {
    await expect(page.getByRole('status')).toHaveText('Das Spiel ist angehalten.')
    await expect(page.getByRole('button', { name: 'Buzzer' })).toHaveCount(0)
  }
  await anna.getByRole('button', { name: 'Fortsetzen' }).click()
  await expect(ben.getByRole('button', { name: 'Buzzer' })).toBeVisible()
})

test('during a game a player and the room admin leave after a question, and the others play on', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  const cleo = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await followInvitation(cleo, anna)
  await joinRoom(cleo, 'Cleo', 'Rot')
  await expect(playersIn(anna, 'Rot')).toHaveText(['Anna', 'Cleo'])
  await addTestRound(anna, 10)
  await startEvening(anna)
  await expect(cleo.getByRole('button', { name: 'Buzzer' })).toBeVisible()

  await pressInMenu(anna, 'Raum verlassen')
  await anna.getByRole('button', { name: 'Ja, verlassen' }).click()

  await expect(anna.getByRole('button', { name: 'Raum eröffnen' })).toBeVisible()
  await expect(ben.getByRole('region', CONTROL_BAR)).toBeVisible()
  await expect(cleo.getByRole('button', { name: 'Buzzer' })).toBeVisible()
  await pressInMenu(cleo, 'Raum verlassen')
  await cleo.getByRole('button', { name: 'Abbrechen' }).click()
  await expect(cleo.getByRole('button', { name: 'Buzzer' })).toBeVisible()
  await pressInMenu(cleo, 'Raum verlassen')
  await cleo.getByRole('button', { name: 'Ja, verlassen' }).click()
  await expect(cleo.getByRole('button', { name: 'Raum eröffnen' })).toBeVisible()
})

test('once the role has moved on, the control bar appears for the new room admin', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  const cleo = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await followInvitation(cleo, anna)
  await joinRoom(cleo, 'Cleo', 'Rot')
  await expect(playersIn(ben, 'Rot')).toHaveText(['Anna', 'Cleo'])
  await anna.getByRole('button', { name: 'Raum verlassen' }).click()
  await expect(ben.getByRole('listitem').filter({ hasText: 'Raum-Admin' })).toHaveText(/Ben/)

  await addTestRound(ben, 10)
  await startEvening(ben)

  await expect(ben.getByRole('region', CONTROL_BAR)).toBeVisible()
  await expect(cleo.getByRole('button', { name: 'Buzzer' })).toBeVisible()
  await expect(cleo.getByRole('region', CONTROL_BAR)).toHaveCount(0)
})

test('during a round the room admin finds all sections in the settings menu, cannot move a player there but removes one, while the round runs on for the others and neither player nor television has the menu', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  const cleo = await phone(browser)
  const screen = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await followInvitation(cleo, anna)
  await joinRoom(cleo, 'Cleo', 'Blau')
  await followInvitation(screen, anna)
  await screen.getByRole('button', { name: 'Zuschauen' }).click()
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben', 'Cleo'])
  await addTestRound(anna, 10)
  await startEvening(anna)
  await expect(ben.getByRole('button', { name: 'Buzzer' })).toBeVisible()

  await expect(screen.getByText('Wer buzzert zuerst?')).toBeVisible()

  const menu = await openSettings(anna, 'Spieler')

  await expect(menu.getByRole('tab')).toHaveText([
    'Raum',
    'Playlist',
    'Spiele',
    'Spieler',
    'Punkte',
  ])
  for (const page of [ben, screen]) {
    await expect(page.getByRole('button', { name: 'Admin-Menü' })).toHaveCount(0)
  }
  await expect(menu.getByRole('button', { name: 'Ben nach Rot verschieben' })).toBeDisabled()
  await expect(menu).toContainText('Spieler lassen sich erst nach der Runde verschieben.')
  await expect(ben.getByRole('button', { name: 'Buzzer' })).toBeVisible()
  await menu.getByRole('button', { name: 'Cleo entfernen' }).click()
  await expect(cleo.getByRole('status')).toHaveText('Du wurdest aus dem Raum entfernt.')
  await expect(menu.getByRole('region', { name: 'Spieler Blau' })).not.toContainText('Cleo')
  await expect(ben.getByRole('button', { name: 'Buzzer' })).toBeVisible()
})

test('when the room admin corrects a score in the settings menu, players and television see the new score and the hint, which a reload does not bring back', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  const television = await phone(browser, { viewport: { width: 1920, height: 1080 } })
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await followInvitation(television, anna)
  await television.getByRole('button', { name: 'Zuschauen' }).click()
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await addTestRound(anna, 10)
  await startEvening(anna)
  await expect(ben.getByRole('button', { name: 'Buzzer' })).toBeVisible()
  // Paused, so that the short test round does not end and close the menu while it opens.
  await pressInMenu(anna, 'Anhalten')
  await expect(anna.getByRole('button', { name: 'Fortsetzen' })).toBeVisible()

  const menu = await openSettings(anna, 'Punkte')
  await menu.getByLabel('Team').selectOption({ label: 'Rot' })
  await menu.getByLabel('Punkte dazu (+) oder ab (−)').fill('20')
  await menu.getByRole('button', { name: 'Korrigieren' }).click()

  for (const page of [anna, ben, television]) {
    await expect(correctionNoticeOf(page)).toHaveText('Punkte korrigiert: Rot +20')
  }
  for (const page of [ben, television]) {
    await expect(scoreboardOf(page).getByRole('group', { name: 'Rot 20' })).toBeVisible()
  }
  await expect(correctionNoticeOf(television)).toHaveCSS('font-size', '48px')
  await expect(menu.getByRole('row', { name: /^Stand/ })).toHaveText(/Stand\s*20\s*0/)
  await expect(menu.getByRole('list', { name: 'Korrekturen' })).toHaveText('Runde 1: Rot +20')

  await television.reload()

  await expect(scoreboardOf(television).getByRole('group', { name: 'Rot 20' })).toBeVisible()
  await expect(correctionNoticeOf(television)).toHaveCount(0)
})

// The open settings menu hides the rest of the page from the accessibility tree, not from sight.
function correctionNoticeOf(page: Page) {
  return page.getByText(/^Punkte korrigiert:/)
}
