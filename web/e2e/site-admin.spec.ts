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

async function openArea(page: Page, name: string) {
  await page.getByRole('button', { name, exact: true }).click()
}

async function signInAsSiteAdmin(page: Page) {
  await page.goto('/admin')
  await page.getByLabel('Geheimnis').fill(SITE_ADMIN_SECRET)
  await page.getByRole('button', { name: 'Anmelden', exact: true }).click()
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

test('the site admin stays signed in on the phone until signing out', async ({ browser }) => {
  const siteAdmin = await phone(browser)
  await signInAsSiteAdmin(siteAdmin)

  await siteAdmin.reload()
  await expect(siteAdmin.getByRole('heading', { name: 'Räume' })).toBeVisible()

  await siteAdmin.getByRole('button', { name: 'Abmelden' }).click()
  await expect(siteAdmin.getByLabel('Geheimnis')).toBeVisible()
  await siteAdmin.reload()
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
    .getByRole('button', { name: 'Ansehen' })
    .click()
  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)
  await openArea(page, 'Konten')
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
  await openArea(siteAdmin, 'Konten')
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

test('the site admin helps a stuck room: makes someone else room admin, pauses the evening and removes a player', async ({
  browser,
}) => {
  const siteAdmin = await phone(browser)
  const anna = await phone(browser)
  const ben = await phone(browser)
  await signInAsSiteAdmin(siteAdmin)
  await openRoom(anna, 'Anna', 'Rot')
  const code = (await roomCode(anna).textContent())!
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  const room = siteAdmin.getByRole('region', { name: `Raum ${code}` })
  await room.getByRole('button', { name: 'Ansehen' }).click()
  await expect(room.getByRole('button', { name: 'Abend anhalten' })).toHaveCount(0)

  const seatOfBen = room.getByRole('listitem', { name: 'Ben' })
  await seatOfBen.getByRole('button', { name: 'Zum Raum-Admin' }).click()

  await expect(seatOfBen).toContainText('Raum-Admin · verbunden')
  for (const device of [anna, ben]) {
    await expect(device.getByRole('status', { name: 'Hinweis' })).toHaveText(
      'Der Super-Admin hat Ben zum Raum-Admin gemacht.',
    )
  }

  const seatOfAnna = room.getByRole('listitem', { name: 'Anna' })
  await seatOfAnna.getByRole('button', { name: 'Entfernen' }).click()
  await seatOfAnna.getByRole('button', { name: 'Ja, entfernen' }).click()

  // The lobby and the note about Ben are status lines too, until the removal reaches her phone.
  await expect(
    anna.getByRole('status').filter({ hasText: 'Du wurdest aus dem Raum entfernt.' }),
  ).toBeVisible({ timeout: 20_000 })
  await expect(seatOfAnna).toHaveCount(0)
  await openArea(siteAdmin, 'Protokoll')
  await expect(siteAdmin.getByRole('list', { name: 'Einträge' })).toContainText(
    `Raum ${code}: Anna entfernt`,
  )
  await expectNoHorizontalScrolling(siteAdmin)
  await expectTextContrastOfAtLeast4_5(siteAdmin)
})

test('the site admin reads in the statistics that rooms were opened, on a phone and on a PC', async ({
  browser,
}) => {
  const anna = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await expect(roomCode(anna)).toBeVisible()

  for (const viewport of [
    { width: 360, height: 640 },
    { width: 1440, height: 900 },
  ]) {
    const siteAdmin = await phone(browser, { viewport })
    await signInAsSiteAdmin(siteAdmin)
    await openArea(siteAdmin, 'Statistik')
    await openArea(siteAdmin, '90 Tage')

    // Other tests open rooms too, so only that there are some is certain.
    await expect(siteAdmin.getByRole('figure', { name: 'Räume pro Tag' })).toContainText(
      /Räume[1-9]/,
    )
    await siteAdmin.getByText('Zahlen je Tag').click()
    await expect(siteAdmin.getByRole('columnheader', { name: 'Spieler' })).toBeVisible()
    await expectNoHorizontalScrolling(siteAdmin)
    await expectTextContrastOfAtLeast4_5(siteAdmin)
  }
})

test('a super admin signs in with the own account and is signed out once the role is taken away', async ({
  browser,
}) => {
  const lena = uniqueUsername()
  const phoneOfLena = await phone(browser)
  await register(phoneOfLena, lena)
  await expectSignedInAs(phoneOfLena, lena)
  const siteAdmin = await phone(browser)
  await signInAsSiteAdmin(siteAdmin)
  await openArea(siteAdmin, 'Konten')
  const account = siteAdmin.getByRole('region', { name: `Konto ${lena}` })
  await account.getByRole('button', { name: 'Zum Super-Admin' }).click()
  await account.getByRole('button', { name: 'Ja, zum Super-Admin' }).click()
  await expect(account).toContainText('Super-Admin')

  const laptopOfLena = await phone(browser, { viewport: { width: 1440, height: 900 } })
  await laptopOfLena.goto('/admin')
  await laptopOfLena.getByLabel('Benutzername').fill(lena)
  await laptopOfLena.getByLabel('Passwort').fill('geheim12')
  await laptopOfLena.getByRole('button', { name: 'Mit Konto anmelden' }).click()
  await expect(laptopOfLena.getByText(`Angemeldet als ${lena}`)).toBeVisible()
  const menu = (await laptopOfLena.getByRole('navigation', { name: 'Bereiche' }).boundingBox())!
  const rooms = (await laptopOfLena.getByRole('heading', { name: 'Räume' }).boundingBox())!
  expect(menu.x + menu.width).toBeLessThan(rooms.x)
  await expectNoHorizontalScrolling(laptopOfLena)
  await expectTextContrastOfAtLeast4_5(laptopOfLena)

  await account.getByRole('button', { name: 'Rolle entziehen' }).click()

  await expect(laptopOfLena.getByLabel('Geheimnis')).toBeVisible()
  await expect(laptopOfLena.getByRole('alert')).toContainText(
    'Zugang zum Admin-Bereich ist beendet',
  )
})

test('a blocked account is signed out and cannot sign in until it is unblocked', async ({
  browser,
}) => {
  const spammer = uniqueUsername()
  const phoneOfSpammer = await phone(browser)
  await register(phoneOfSpammer, spammer)
  await expectSignedInAs(phoneOfSpammer, spammer)
  const siteAdmin = await phone(browser)
  await signInAsSiteAdmin(siteAdmin)
  await openArea(siteAdmin, 'Konten')
  const account = siteAdmin.getByRole('region', { name: `Konto ${spammer}` })

  await account.getByRole('button', { name: 'Sperren' }).click()
  await account.getByRole('button', { name: 'Ja, sperren' }).click()

  await expect(phoneOfSpammer.getByRole('button', { name: 'Registrieren' })).toBeVisible()
  const signIn = async () => {
    await phoneOfSpammer.getByLabel('Benutzername').fill(spammer)
    await phoneOfSpammer.getByLabel('Passwort').fill('geheim12')
    await phoneOfSpammer.getByRole('button', { name: 'Anmelden' }).click()
  }
  await signIn()
  await expect(
    phoneOfSpammer.getByRole('form', { name: 'Konto' }).getByRole('alert'),
  ).toContainText('gesperrt')

  await account.getByRole('button', { name: 'Entsperren' }).click()
  await expect(account.getByRole('button', { name: 'Sperren', exact: true })).toBeVisible()
  await signIn()
  await expectSignedInAs(phoneOfSpammer, spammer)
})

test('the site admin adds a sentence, corrects it and switches it off, on a phone and on a PC', async ({
  browser,
}) => {
  const name = uniqueUsername()
  const siteAdmin = await phone(browser)
  await signInAsSiteAdmin(siteAdmin)
  await openArea(siteAdmin, 'Inhalte')
  await siteAdmin.getByRole('combobox', { name: 'Spiel' }).selectOption('Stille Post')
  await siteAdmin.getByRole('button', { name: 'Neuer Eintrag' }).click()
  const form = siteAdmin.getByRole('form')

  await form.getByLabel('Satz').fill('')
  await form.getByRole('button', { name: 'Eintrag anlegen' }).click()
  await expect(form.getByRole('alert')).toBeVisible()
  await expectNoHorizontalScrolling(siteAdmin)
  await expectTextContrastOfAtLeast4_5(siteAdmin)
  await form.getByLabel('Satz').fill(`Otter ${name} tanzt`)
  await form.getByRole('button', { name: 'Eintrag anlegen' }).click()

  await expect(siteAdmin.getByRole('status')).toContainText('Gespeichert.')
  await form.getByLabel('Satz').fill(`Otter ${name} backt`)
  await form.getByRole('button', { name: 'Speichern' }).click()
  await expect(form.getByRole('button', { name: 'Speichern' })).toBeVisible()
  await expect(siteAdmin.getByRole('status')).toContainText('Gespeichert.')
  await siteAdmin.getByRole('button', { name: 'Zurück zur Liste' }).click()
  await siteAdmin.getByRole('searchbox', { name: 'Suche' }).fill(name)
  await expect(siteAdmin.getByRole('status')).toHaveText('1 Eintrag gefunden')
  await expectNoHorizontalScrolling(siteAdmin)
  await expectTextContrastOfAtLeast4_5(siteAdmin)

  const deskOfAdmin = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const pc = await deskOfAdmin.newPage()
  await signInAsSiteAdmin(pc)
  await openArea(pc, 'Inhalte')
  await pc.getByRole('searchbox', { name: 'Suche' }).fill(name)
  const listed = pc.getByRole('switch', { name: `Otter ${name} backt` })
  await expect(listed).toBeChecked()
  await pc.getByRole('button', { name: `Otter ${name} backt` }).click()
  await expect(pc.getByRole('form').getByLabel('Satz')).toHaveValue(`Otter ${name} backt`)
  await listed.click()

  await expect(listed).not.toBeChecked()
  await expect(
    pc.getByRole('form').getByRole('switch', { name: 'Eingeschaltet' }),
  ).not.toBeChecked()
  await expectNoHorizontalScrolling(pc)
  await expectTextContrastOfAtLeast4_5(pc)
  await openArea(pc, 'Protokoll')
  await expect(
    pc.getByText(`Inhalt ausgeschaltet: Stille Post, „Otter ${name} backt“`),
  ).toBeVisible()
  await deskOfAdmin.close()
})
