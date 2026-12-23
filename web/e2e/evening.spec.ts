import { expect, test, type Page } from '@playwright/test'
import {
  addTestRound,
  closeOpenDevices,
  closeSettings,
  device,
  followInvitation,
  invitationLink,
  joinRoom,
  openRoom,
  openSettings,
  phone,
  playersIn,
  roomCode,
  scoreboardOf,
  startEvening,
} from './lobby'

test.afterEach(closeOpenDevices)

function upcomingOn(page: Page) {
  return page.getByRole('region', { name: 'Als Nächstes' })
}

function acceptancesOn(page: Page) {
  return upcomingOn(page).getByRole('list', { name: 'Zusagen' }).getByRole('listitem')
}

test('two evenings in a row in the same room, the first with two rounds', async ({ browser }) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  const code = await roomCode(anna).textContent()
  await addTestRound(anna, 30)
  await addTestRound(anna, 40)
  await (await openSettings(anna, 'Playlist')).getByLabel('Multiplikator Runde 2').selectOption('3')
  await closeSettings(anna)

  await startEvening(anna)
  for (const page of [anna, ben]) {
    await expect(page.getByText('Runde 1 von 2', { exact: true })).toBeVisible()
  }
  await ben.getByRole('button', { name: 'Buzzer' }).click()

  for (const page of [anna, ben]) {
    await expect(upcomingOn(page)).toContainText('Runde 2 von 2')
    await expect(upcomingOn(page)).toContainText('Zählt ×3')
    await expect(scoreboardOf(page)).toHaveText(/Rot\s*0.*Blau\s*30/)
  }
  await anna.getByRole('button', { name: 'Annehmen' }).click()
  await expect(acceptancesOn(ben)).toHaveText(['Anna bereit', 'Ben ausstehend'])
  await ben.getByRole('button', { name: 'Annehmen' }).click()

  for (const page of [anna, ben]) {
    await expect(page.getByText('Runde 2 von 2', { exact: true })).toBeVisible()
    await expect(page.getByText('Zählt ×3')).toBeVisible()
  }
  await anna.getByRole('button', { name: 'Buzzer' }).click()

  for (const page of [anna, ben]) {
    await expect(page.getByRole('heading', { name: 'Rot gewinnt' })).toBeVisible()
    await expect(scoreboardOf(page)).toHaveText(/Rot\s*120.*Blau\s*30/)
  }
  await expect(ben.getByRole('button', { name: 'Zurück in die Lobby' })).toBeHidden()
  await anna.getByRole('button', { name: 'Zurück in die Lobby' }).click()

  for (const page of [anna, ben]) {
    await expect(roomCode(page)).toHaveText(code!)
    await expect(playersIn(page, 'Rot')).toHaveText(['Anna'])
    await expect(playersIn(page, 'Blau')).toHaveText(['Ben'])
    await expect(page.getByRole('region', { name: 'Playlist' }).getByRole('listitem')).toHaveCount(
      2,
    )
  }
  await startEvening(anna)

  for (const page of [anna, ben]) {
    await expect(page.getByText('Runde 1 von 2', { exact: true })).toBeVisible()
    await expect(scoreboardOf(page)).toHaveText(/Rot\s*0.*Blau\s*0/)
  }
  await ben.getByRole('button', { name: 'Buzzer' }).click()
  await expect(upcomingOn(anna)).toContainText('Runde 2 von 2')
  await expect(ben.getByRole('button', { name: 'Nächste Runde starten' })).toBeHidden()
  await anna.getByRole('button', { name: 'Nächste Runde starten' }).click()
  await expect(ben.getByText('Runde 2 von 2', { exact: true })).toBeVisible()
  await ben.getByRole('button', { name: 'Buzzer' }).click()

  for (const page of [anna, ben]) {
    await expect(page.getByRole('heading', { name: 'Blau gewinnt' })).toBeVisible()
    await expect(scoreboardOf(page)).toHaveText(/Rot\s*0.*Blau\s*150/)
  }
})

test('a latecomer watches the running round without a buzzer, and a closed and reopened browser takes the same seat', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const benDevice = await device(browser)
  const ben = await benDevice.newPage()
  const cleo = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  const invitation = await invitationLink(anna).textContent()
  await addTestRound(anna, 30)
  await startEvening(anna)
  await expect(ben.getByText('Runde 1 von 1', { exact: true })).toBeVisible()

  await cleo.goto(invitation!)
  await expect(cleo.getByRole('heading', { name: /^Raum / })).toBeVisible()
  await joinRoom(cleo, 'Cleo', 'Blau')
  await expect(cleo.getByText('Runde 1 von 1', { exact: true })).toBeVisible()
  await expect(cleo.getByRole('button', { name: 'Buzzer' })).toBeHidden()

  await ben.close()
  const benAgain = await benDevice.newPage()
  await benAgain.goto('/')
  await expect(benAgain.getByText('Runde 1 von 1', { exact: true })).toBeVisible()
  await benAgain.getByRole('button', { name: 'Buzzer' }).click()

  for (const page of [anna, cleo, benAgain]) {
    await expect(page.getByRole('heading', { name: 'Blau gewinnt' })).toBeVisible()
    await expect(scoreboardOf(page)).toHaveText(/Blau\s*30/)
  }
})
