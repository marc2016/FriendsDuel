import { expect, test, type Page } from '@playwright/test'

async function openRoom(page: Page, nickname: string, team: 'Rot' | 'Blau') {
  await page.goto('/')
  await page.getByLabel('Spitzname').fill(nickname)
  await page.getByRole('radio', { name: team }).check()
  await page.getByRole('button', { name: 'Raum eröffnen' }).click()
}

test('visitor opens a room and sees the lobby with the own name in the chosen team', async ({
  page,
}) => {
  await openRoom(page, 'Marc', 'Blau')

  await expect(page.getByLabel('Raum-Code')).toHaveText(/^[A-HJ-NP-Z2-9]{5}$/)
  const ownSeat = page.getByRole('region', { name: 'Team Blau' }).getByRole('listitem')
  await expect(ownSeat).toContainText('Marc')
  await expect(ownSeat).toContainText('Du')
  await expect(ownSeat).toContainText('Raum-Admin')
  await expect(page.getByRole('region', { name: 'Team Rot' }).getByRole('listitem')).toHaveCount(0)
})

test('no room is opened when the nickname is too short, too long or empty', async ({ page }) => {
  for (const nickname of ['M', 'Einundzwanzig Zeichen', '']) {
    await openRoom(page, nickname, 'Rot')

    await expect(page.getByRole('alert')).toHaveText(
      'Der Spitzname muss 2 bis 20 Zeichen lang sein.',
    )
    await expect(page.getByLabel('Raum-Code')).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Raum eröffnen' })).toBeVisible()
  }
})

test('two rooms opened one after the other have different codes and only their own players', async ({
  browser,
}) => {
  const firstBrowser = await browser.newContext()
  const secondBrowser = await browser.newContext()
  const first = await firstBrowser.newPage()
  const second = await secondBrowser.newPage()

  await openRoom(first, 'Anna', 'Rot')
  await expect(first.getByLabel('Raum-Code')).toBeVisible()
  await openRoom(second, 'Ben', 'Rot')
  await expect(second.getByLabel('Raum-Code')).toBeVisible()

  expect(await first.getByLabel('Raum-Code').textContent()).not.toBe(
    await second.getByLabel('Raum-Code').textContent(),
  )
  await expect(first.getByTestId('nickname')).toHaveText(['Anna'])
  await expect(second.getByTestId('nickname')).toHaveText(['Ben'])
  await expect(first.getByLabel('Einladungslink')).toHaveText(
    `http://localhost:5173/r/${await first.getByLabel('Raum-Code').textContent()}`,
  )

  await firstBrowser.close()
  await secondBrowser.close()
})
