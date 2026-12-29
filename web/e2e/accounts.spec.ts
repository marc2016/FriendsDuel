import { expect, test, type Page } from '@playwright/test'
import {
  addTestRound,
  closeOpenDevices,
  device,
  figureDialogOf,
  figureIn,
  finishFigure,
  followInvitation,
  joinRoom,
  openFigureDialog,
  openRoom,
  phone,
  playersIn,
  register,
  uniqueUsername,
  startEvening,
} from './lobby'
import { expectNoHorizontalScrolling, expectTextContrastOfAtLeast4_5 } from './helpers'

test.afterEach(closeOpenDevices)

function account(page: Page) {
  return page.getByRole('region', { name: 'Konto' })
}

test('a player who registers stays signed in after closing and opening the browser again until signing out', async ({
  browser,
}) => {
  const username = uniqueUsername()
  const firstVisit = await device(browser)
  const page = await firstVisit.newPage()
  await register(page, username, 'geheim12')
  await expect(account(page)).toContainText(`Angemeldet als ${username}`)
  const remembered = await firstVisit.storageState()
  await firstVisit.close()

  const reopened = await (await device(browser, { storageState: remembered })).newPage()
  await reopened.goto('/')
  await expect(account(reopened)).toContainText(`Angemeldet als ${username}`)

  await account(reopened).getByRole('button', { name: 'Abmelden' }).click()

  await expect(reopened.getByRole('button', { name: 'Registrieren' })).toBeVisible()
  await expect(reopened.getByRole('button', { name: 'Anmelden' })).toBeVisible()
  await reopened.reload()
  await expect(reopened.getByRole('button', { name: 'Registrieren' })).toBeVisible()
})

test('a player stays signed in when the browser has emptied the local storage', async ({
  browser,
}) => {
  const username = uniqueUsername()
  const page = await phone(browser)
  await register(page, username, 'geheim12')
  await expect
    .poll(async () => (await page.context().cookies()).map((cookie) => cookie.name))
    .toContain('friendsduel.signInKey')

  await page.evaluate(() => window.localStorage.clear())
  await page.reload()

  await expect(account(page)).toContainText(`Angemeldet als ${username}`)
})

test('a registered player signs in on another phone with the username in capitals', async ({
  browser,
}) => {
  const username = uniqueUsername()
  await register(await phone(browser), username, 'geheim12')
  const otherPhone = await phone(browser)
  await otherPhone.goto('/')

  await otherPhone.getByLabel('Benutzername').fill(username.toUpperCase())
  await otherPhone.getByLabel('Passwort').fill('geheim12')
  await otherPhone.getByRole('button', { name: 'Anmelden' }).click()

  await expect(account(otherPhone)).toContainText(`Angemeldet als ${username}`)
})

test('a registered player signs in on another phone with a space after the username', async ({
  browser,
}) => {
  const username = uniqueUsername()
  await register(await phone(browser), username, 'geheim12')
  const otherPhone = await phone(browser)
  await otherPhone.goto('/')

  await otherPhone.getByLabel('Benutzername').fill(`${username} `)
  await otherPhone.getByLabel('Passwort').fill('geheim12')
  await otherPhone.getByRole('button', { name: 'Anmelden' }).click()

  await expect(account(otherPhone)).toContainText(`Angemeldet als ${username}`)
  await expect(otherPhone.getByText('Benutzername oder Passwort stimmt nicht.')).toHaveCount(0)
})

test('the account parts of the start page fit a 360 × 640 phone with readable text', async ({
  page,
}) => {
  await register(page, 'x', 'kurz')
  await expect(page.getByRole('form', { name: 'Konto' }).getByRole('alert')).toBeVisible()
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)

  await register(page, uniqueUsername(), 'geheim12')
  await expect(account(page)).toBeVisible()
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)
})

async function signIn(page: Page, username: string, password: string) {
  await page.goto('/')
  await page.getByLabel('Benutzername').fill(username)
  await page.getByLabel('Passwort').fill(password)
  await page.getByRole('button', { name: 'Anmelden' }).click()
  await expect(account(page)).toContainText('Angemeldet als')
}

test('a figure saved in the profile on the phone is prefilled on the join page of a laptop', async ({
  browser,
}) => {
  const username = uniqueUsername()
  const phoneOfMarc = await phone(browser)
  await register(phoneOfMarc, username, 'geheim12')
  await account(phoneOfMarc).getByRole('link', { name: 'Profil' }).click()
  const profile = phoneOfMarc.getByRole('form', { name: 'Profil' })
  await profile.getByLabel('Spitzname').fill('Marc')
  await (await openFigureDialog(phoneOfMarc)).getByRole('radio', { name: 'Krone' }).check()
  await finishFigure(phoneOfMarc)
  await profile.getByRole('button', { name: 'Speichern' }).click()
  await phoneOfMarc.reload()
  await expect(phoneOfMarc.getByRole('form', { name: 'Profil' })).toBeVisible()
  await expect(
    (await openFigureDialog(phoneOfMarc)).getByRole('radio', { name: 'Krone' }),
  ).toBeChecked()
  const host = await phone(browser)
  await openRoom(host, 'Anna', 'Rot')
  const laptop = await phone(browser)
  await signIn(laptop, username, 'geheim12')

  await followInvitation(laptop, host)

  await expect(laptop.getByLabel('Spitzname')).toHaveValue('Marc')
  await expect((await openFigureDialog(laptop)).getByRole('radio', { name: 'Krone' })).toBeChecked()
  await finishFigure(laptop)
  await joinRoom(laptop, 'Marc', 'Blau')
  await expect(figureIn(host, 'Blau', 'Marc')).toBeVisible()
})

test('a room admin who joins the room from a second phone with the same account takes the seat there', async ({
  browser,
}) => {
  const username = uniqueUsername()
  const firstPhone = await phone(browser)
  await register(firstPhone, username, 'geheim12')
  await expect(account(firstPhone)).toBeVisible()
  await firstPhone.getByLabel('Spitzname').fill('Marc')
  await firstPhone.getByRole('radio', { name: 'Rot' }).check()
  await firstPhone.getByRole('button', { name: 'Raum eröffnen' }).click()
  const ben = await phone(browser)
  await followInvitation(ben, firstPhone)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(firstPhone, 'Blau')).toHaveText(['Ben'])
  const secondPhone = await phone(browser)
  await signIn(secondPhone, username, 'geheim12')

  await followInvitation(secondPhone, firstPhone)
  await joinRoom(secondPhone, 'Marc', 'Blau')

  await expect(playersIn(secondPhone, 'Rot')).toHaveText(['Marc'])
  await expect(secondPhone.getByRole('button', { name: 'Admin-Menü' })).toBeVisible()
  await expect(firstPhone.getByRole('status')).toHaveText(
    'Dein Platz ist auf ein anderes Gerät umgezogen.',
  )
  await expect(firstPhone.getByRole('button', { name: 'Raum eröffnen' })).toBeVisible()
  await expect(playersIn(ben, 'Rot')).toHaveText(['Marc'])
})

test('the profile fits a 360 × 640 phone with readable text, signed out, signed in and with the figure dialog open', async ({
  page,
}) => {
  await page.goto('/profil')
  await expect(page.getByRole('form', { name: 'Konto' })).toBeVisible()
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)

  await register(page, uniqueUsername(), 'geheim12')
  await account(page).getByRole('link', { name: 'Profil' }).click()
  await page.getByRole('form', { name: 'Profil' }).getByLabel('Spitzname').fill('M')
  await page.getByRole('button', { name: 'Speichern' }).click()
  await expect(page.getByRole('form', { name: 'Profil' }).getByRole('alert')).toBeVisible()
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)

  const dialog = await openFigureDialog(page)
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)
  await expect(dialog.getByRole('button', { name: 'Fertig' })).toBeInViewport({ ratio: 1 })
  await page.keyboard.press('Escape')
  await expect(figureDialogOf(page)).toHaveCount(0)

  await page.getByRole('button', { name: 'Konto löschen' }).click()
  await page.getByLabel('Passwort zur Bestätigung').fill('falsch12')
  await page.getByRole('button', { name: 'Endgültig löschen' }).click()
  await expect(page.getByRole('alertdialog').getByRole('alert')).toBeVisible()
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)
})

test('a player who changes the password on the phone signs in with the new one from then on and the laptop is signed out', async ({
  browser,
}) => {
  const username = uniqueUsername()
  const phoneOfMarc = await phone(browser)
  await register(phoneOfMarc, username, 'geheim12')
  await expect(account(phoneOfMarc)).toBeVisible()
  const laptop = await phone(browser)
  await signIn(laptop, username, 'geheim12')

  await phoneOfMarc.goto('/profil')
  const passwordForm = phoneOfMarc.getByRole('form', { name: 'Passwort ändern' })
  await passwordForm.getByLabel('Bisheriges Passwort').fill('geheim12')
  await passwordForm.getByLabel('Neues Passwort').fill('neues-pw10')
  await passwordForm.getByRole('button', { name: 'Passwort ändern' }).click()

  await expect(phoneOfMarc.getByRole('status')).toHaveText(
    'Dein Passwort ist geändert. Alle anderen Geräte sind abgemeldet.',
  )
  await expect(laptop.getByRole('button', { name: 'Registrieren' })).toBeVisible()
  await phoneOfMarc.reload()
  await expect(phoneOfMarc.getByRole('form', { name: 'Profil' })).toBeVisible()
  await laptop.getByLabel('Benutzername').fill(username)
  await laptop.getByLabel('Passwort').fill('geheim12')
  await laptop.getByRole('button', { name: 'Anmelden' }).click()
  await expect(laptop.getByRole('form', { name: 'Konto' }).getByRole('alert')).toHaveText(
    'Benutzername oder Passwort stimmt nicht.',
  )
  await signIn(laptop, username, 'neues-pw10')
})

test('a player who deletes the account with the password is signed out and the username is free again', async ({
  browser,
}) => {
  const username = uniqueUsername()
  const phoneOfMarc = await phone(browser)
  await register(phoneOfMarc, username, 'geheim12')
  await expect(account(phoneOfMarc)).toBeVisible()

  await phoneOfMarc.goto('/profil')
  await phoneOfMarc.getByRole('button', { name: 'Konto löschen' }).click()
  await phoneOfMarc.getByLabel('Passwort zur Bestätigung').fill('geheim12')
  await phoneOfMarc.getByRole('button', { name: 'Endgültig löschen' }).click()

  await expect(phoneOfMarc.getByRole('status')).toHaveText('Dein Konto ist gelöscht.')
  await expect(phoneOfMarc.getByRole('form', { name: 'Konto' })).toBeVisible()
  const newVisitor = await phone(browser)
  await register(newVisitor, username, 'anderes1')
  await expect(account(newVisitor)).toContainText(`Angemeldet als ${username}`)
  await account(newVisitor).getByRole('link', { name: 'Profil' }).click()
  await expect(newVisitor.getByRole('region', { name: 'Abende' })).toContainText(
    'Noch kein Abend gezählt.',
  )
})

test('the account field in the room fits a 360 × 640 phone with readable text, as guest and signed in', async ({
  page,
}) => {
  await openRoom(page, 'Anna', 'Rot')
  await expect(page.getByRole('button', { name: 'Konto' })).toBeInViewport({ ratio: 1 })
  await page.getByRole('button', { name: 'Konto' }).click()
  const field = page.getByRole('dialog', { name: 'Konto' })
  await field.getByLabel('Benutzername').fill('x')
  await field.getByLabel('Passwort').fill('kurz')
  await field.getByRole('button', { name: 'Registrieren' }).click()
  await expect(field.getByRole('alert')).toBeVisible()
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)

  await field.getByLabel('Benutzername').fill(uniqueUsername())
  await field.getByLabel('Passwort').fill('geheim12')
  await field.getByRole('button', { name: 'Registrieren' }).click()
  await expect(field).toContainText('Angemeldet als')
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)
  await field.getByRole('button', { name: 'Schließen' }).click()
  await expect(playersIn(page, 'Rot')).toHaveText(['Anna'])
})

test('an evening of two accounts and a guest counts in the profile and on the leaderboard', async ({
  browser,
}) => {
  const usernameOfMarc = uniqueUsername()
  const usernameOfAnna = uniqueUsername()
  const marc = await phone(browser)
  await register(marc, usernameOfMarc, 'geheim12')
  await expect(account(marc)).toBeVisible()
  await marc.getByLabel('Spitzname').fill('Marc')
  await marc.getByRole('radio', { name: 'Rot' }).check()
  await marc.getByRole('button', { name: 'Raum eröffnen' }).click()
  const anna = await phone(browser)
  await register(anna, usernameOfAnna, 'geheim12')
  await expect(account(anna)).toBeVisible()
  await followInvitation(anna, marc)
  await joinRoom(anna, 'Anna', 'Rot')
  const ben = await phone(browser)
  await followInvitation(ben, marc)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(marc, 'Blau')).toHaveText(['Ben'])
  await addTestRound(marc, 30)
  await startEvening(marc)
  await marc.getByRole('button', { name: 'Buzzer' }).click()
  await expect(marc.getByRole('heading', { name: 'Rot gewinnt' })).toBeVisible()

  await marc.goto('/profil')

  const evenings = marc.getByRole('region', { name: 'Abende' })
  await expect(evenings).toContainText('1 gespielt')
  await expect(evenings).toContainText('1 gewonnen')
  await expect(evenings).toContainText('100 % Siegquote')
  const entry = marc.getByRole('list', { name: 'Verlauf' }).getByRole('listitem')
  await expect(entry).toContainText('Team Rot')
  await expect(entry).toContainText('gewonnen')
  await expect(entry).toContainText('30 : 0')
  await expect(entry).toContainText('Rot: Marc, Anna')
  await expect(entry).toContainText('Blau: Ben')
  await expectNoHorizontalScrolling(marc)
  await expectTextContrastOfAtLeast4_5(marc)

  await marc.getByRole('link', { name: 'Zur Bestenliste' }).click()

  const leaderboard = marc.getByRole('table', { name: 'Bestenliste' })
  await expect(leaderboard.getByRole('row', { name: usernameOfMarc })).toContainText('100 %')
  await expect(leaderboard.getByRole('row', { name: usernameOfAnna })).toContainText('100 %')
  await expectNoHorizontalScrolling(marc)
  await expectTextContrastOfAtLeast4_5(marc)
})

test('the leaderboard offers a visitor who is not signed in to sign in, fitting a 360 × 640 phone', async ({
  page,
}) => {
  await page.goto('/bestenliste')

  await expect(page.getByRole('form', { name: 'Konto' })).toBeVisible()
  await expect(page.getByRole('table', { name: 'Bestenliste' })).toBeHidden()
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)
})
