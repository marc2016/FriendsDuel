import { expect, test, type Page } from '@playwright/test'
import {
  closeOpenDevices,
  device,
  followInvitation,
  joinRoom,
  openRoom,
  openSettings,
  phone,
  playersIn,
} from './lobby'

test.afterEach(closeOpenDevices)

const TELEVISION = { viewport: { width: 1920, height: 1080 } }

async function watch(screen: Page, memberOfRoom: Page) {
  await followInvitation(screen, memberOfRoom)
  await screen.getByRole('button', { name: 'Zuschauen' }).click()
  await expect(screen.getByRole('main', { name: 'Zuschaueransicht' })).toBeVisible()
}

function rootOf(page: Page) {
  return page.locator('html')
}

test('the join page, two phones and a television of a room show Pixel, the television also after a reload', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')

  await followInvitation(ben, anna)
  await expect(rootOf(ben)).toHaveAttribute('data-look', 'pixel')
  await joinRoom(ben, 'Ben', 'Blau')
  await watch(screen, anna)
  await expect(playersIn(screen, 'Blau')).toHaveText(['Ben'])

  for (const page of [anna, ben, screen]) {
    await expect(rootOf(page)).toHaveAttribute('data-look', 'pixel')
    await expect(page.getByTestId('look-backdrop')).toHaveAttribute('data-backdrop', 'pixel')
  }
  await screen.reload()
  await expect(screen.getByRole('main', { name: 'Zuschaueransicht' })).toBeVisible()
  await expect(rootOf(screen)).toHaveAttribute('data-look', 'pixel')
})

test('the room admin finds no choice of look in the section Raum, since Pixel is the only one', async ({
  browser,
}) => {
  const anna = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')

  const menu = await openSettings(anna, 'Raum')

  await expect(menu.getByRole('button', { name: 'Raum schließen' })).toBeVisible()
  await expect(menu.getByRole('group', { name: 'Look' })).toHaveCount(0)
  await expect(menu.getByRole('radio')).toHaveCount(0)
})
