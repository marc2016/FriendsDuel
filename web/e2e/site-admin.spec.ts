import { expect, test, type Page } from '@playwright/test'
import {
  closeOpenDevices,
  followInvitation,
  joinRoom,
  openRoom,
  phone,
  playersIn,
  roomCode,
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
  await signInAsSiteAdmin(page)
  await page
    .getByRole('region', { name: /^Raum / })
    .first()
    .getByRole('button')
    .click()

  await expectNoHorizontalScrolling(page)
  await expectTextContrastOfAtLeast4_5(page)
})
