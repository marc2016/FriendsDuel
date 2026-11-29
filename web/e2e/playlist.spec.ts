import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test'
import { followInvitation, joinRoom, openRoom, playersIn } from './lobby'

const openDevices: BrowserContext[] = []

test.afterEach(async () => {
  for (const device of openDevices.splice(0)) {
    await device.close()
  }
})

async function phone(browser: Browser) {
  const context = await browser.newContext()
  openDevices.push(context)
  return context.newPage()
}

function playlistOf(page: Page) {
  return page.getByRole('region', { name: 'Playlist' })
}

async function addTestRound(page: Page, points: number) {
  await page.getByLabel('Rundentyp').selectOption({ label: 'Testrunde' })
  await page.getByLabel('Punkte').fill(String(points))
  await page.getByRole('button', { name: 'Zur Playlist hinzufügen' }).click()
}

test('the room admin puts the playlist together and every change shows on the other phone', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])

  await addTestRound(anna, 10)
  await addTestRound(anna, 30)
  await expect(playlistOf(ben).getByRole('listitem')).toHaveText([
    /Testrunde.*10 Punkte.*×1/,
    /Testrunde.*30 Punkte.*×1/,
  ])

  await anna.getByLabel('Multiplikator Runde 2').selectOption('3')
  await expect(playlistOf(ben).getByRole('listitem').nth(1)).toContainText('×3')

  await anna.getByRole('button', { name: 'Runde 2 nach oben' }).click()
  await expect(playlistOf(ben).getByRole('listitem')).toHaveText([/30 Punkte.*×3/, /10 Punkte.*×1/])

  await anna.getByRole('button', { name: 'Runde 2 entfernen' }).click()
  await expect(playlistOf(ben).getByRole('listitem')).toHaveText([/30 Punkte.*×3/])

  await expect(playlistOf(ben).getByRole('button')).toHaveCount(0)
  await expect(playlistOf(ben).getByRole('combobox')).toHaveCount(0)
})
