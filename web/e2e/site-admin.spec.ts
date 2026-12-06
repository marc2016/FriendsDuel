import { expect, test, type Page } from '@playwright/test'
import {
  closeOpenDevices,
  expectSignedInAs,
  followInvitation,
  joinRoom,
  openRoom,
  phone,
  playersIn,
  register,
  roomCode,
  uniqueUsername,
} from './lobby'
import { expectNoHorizontalScrolling, expectTextContrastOfAtLeast4_5 } from './helpers'
import { SITE_ADMIN_SECRET } from './siteAdminSecret'

test.afterEach(closeOpenDevices)

async function signInAsSiteAdmin(page: Page) {
  await page.goto('/admin')
  await page.getByLabel('Geheimnis').fill(SITE_ADMIN_SECRET)
  await page.getByRole('button', { name: 'Anmelden' }).click()
  await expect(page.getByRole('heading', { name: 'Räume' })).toBeVisible()
}

test('the start page leads the site admin to the sign-in of the admin area', async ({
  browser,
}) => {
  const siteAdmin = await phone(browser)
  await siteAdmin.goto('/')

  await siteAdmin.getByRole('link', { name: 'Admin-Bereich' }).click()

  await expect(siteAdmin).toHaveURL(/\/admin$/)
  await expect(siteAdmin.getByLabel('Geheimnis')).toBeVisible()
})

test('the site admin sees a new room appear by itself and closes it, which sends everyone in it to the start page', async ({
  browser,
}) => {
  const siteAdmin = await phone(browser)
  const anna = await phone(browser)
  const ben = await phone(browser)
  const tv = await phone(browser)
  await signInAsSiteAdmin(siteAdmin)

  await openRoom(anna, 'Anna', 'Rot')
  const code = (await roomCode(anna).textContent())!
  const room = siteAdmin.getByRole('region', { name: `Raum ${code}` })
  await expect(room).toBeVisible()
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await followInvitation(tv, anna)
  await tv.getByRole('button', { name: 'Zuschauen' }).click()
  await expect(tv.getByRole('main', { name: 'Zuschaueransicht' })).toBeVisible()
  await expect(room.locator('dt:text-is("Verbunden") + dd')).toHaveText('2')

  await room.getByRole('button', { name: 'Schließen' }).click()
  await room.getByRole('button', { name: 'Abbrechen' }).click()
  await expect(room).toBeVisible()
  await expect(anna.getByRole('region', { name: 'Team Blau' })).toBeVisible()

  await room.getByRole('button', { name: 'Schließen' }).click()
  await room.getByRole('button', { name: 'Ja, schließen' }).click()

  for (const device of [anna, ben, tv]) {
    await expect(device.getByRole('status')).toHaveText('Dieser Raum wurde geschlossen.')
    await expect(device.getByRole('button', { name: 'Raum eröffnen' })).toBeVisible()
  }
  await expect(room).toBeHidden()
  await anna.getByLabel('Raum-Code').fill(code)
  await anna.getByRole('button', { name: 'Raum suchen' }).click()
  await expect(anna.getByRole('alert')).toHaveText(
    'Diesen Raum gibt es nicht. Prüfe den Code oder eröffne selbst einen Raum.',
  )
})

test('the admin area fits a 360 × 640 phone with readable text', async ({ page, browser }) => {
  await page.goto('/admin')
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)

  await openRoom(await phone(browser), 'Anna', 'Rot')
  const username = uniqueUsername()
  const phoneOfPlayer = await phone(browser)
  await register(phoneOfPlayer, username)
  await expectSignedInAs(phoneOfPlayer, username)
  await signInAsSiteAdmin(page)
  await page
    .getByRole('region', { name: /^Raum / })
    .first()
    .getByRole('button')
    .click()
  const account = page.getByRole('region', { name: `Konto ${username}` })
  await account.getByRole('button', { name: 'Passwort zurücksetzen' }).click()
  await account.getByRole('button', { name: 'Festlegen' }).click()
  await expect(account.getByRole('alert')).toBeVisible()

  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)
})

test('the site admin sets a new password for an account, which signs out its laptop, and deletes another account after confirming', async ({
  browser,
}) => {
  const marc = uniqueUsername()
  const spammer = uniqueUsername()
  const laptopOfMarc = await phone(browser)
  await register(laptopOfMarc, marc)
  await expectSignedInAs(laptopOfMarc, marc)
  const phoneOfSpammer = await phone(browser)
  await register(phoneOfSpammer, spammer)
  await expectSignedInAs(phoneOfSpammer, spammer)
  const siteAdmin = await phone(browser)
  await signInAsSiteAdmin(siteAdmin)
  const accountOfMarc = siteAdmin.getByRole('region', { name: `Konto ${marc}` })
  await expect(accountOfMarc.locator('dt:text-is("Abende") + dd')).toHaveText('0')

  await accountOfMarc.getByRole('button', { name: 'Passwort zurücksetzen' }).click()
  await accountOfMarc.getByLabel('Neues Passwort').fill('neues-pw9')
  await accountOfMarc.getByRole('button', { name: 'Festlegen' }).click()

  await expect(siteAdmin.getByRole('status')).toHaveText(
    `Das neue Passwort von ${marc} gilt. Alle Geräte des Kontos sind abgemeldet.`,
  )
  await expect(laptopOfMarc.getByRole('button', { name: 'Registrieren' })).toBeVisible()
  await laptopOfMarc.getByLabel('Benutzername').fill(marc)
  await laptopOfMarc.getByLabel('Passwort').fill('neues-pw9')
  await laptopOfMarc.getByRole('button', { name: 'Anmelden' }).click()
  await expect(laptopOfMarc.getByRole('region', { name: 'Konto' })).toContainText(
    `Angemeldet als ${marc}`,
  )

  const accountOfSpammer = siteAdmin.getByRole('region', { name: `Konto ${spammer}` })
  await accountOfSpammer.getByRole('button', { name: 'Löschen' }).click()
  await accountOfSpammer.getByRole('button', { name: 'Abbrechen' }).click()
  await expect(accountOfSpammer).toBeVisible()
  await accountOfSpammer.getByRole('button', { name: 'Löschen' }).click()
  await accountOfSpammer.getByRole('button', { name: 'Ja, löschen' }).click()

  await expect(siteAdmin.getByRole('status')).toHaveText(`Das Konto ${spammer} ist gelöscht.`)
  await expect(accountOfSpammer).toBeHidden()
  await expect(phoneOfSpammer.getByRole('button', { name: 'Registrieren' })).toBeVisible()
  await phoneOfSpammer.getByLabel('Benutzername').fill(spammer)
  await phoneOfSpammer.getByLabel('Passwort').fill('geheim12')
  await phoneOfSpammer.getByRole('button', { name: 'Anmelden' }).click()
  await expect(phoneOfSpammer.getByRole('form', { name: 'Konto' }).getByRole('alert')).toHaveText(
    'Benutzername oder Passwort stimmt nicht.',
  )
})
