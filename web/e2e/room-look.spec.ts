import { expect, test, type Page } from '@playwright/test'
import {
  chooseLook,
  closeOpenDevices,
  device,
  followInvitation,
  joinRoom,
  openRoom,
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

test('when the room admin chooses Trickfilm, the television and two phones show its sunny valley without being reloaded', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await watch(screen, anna)
  await expect(playersIn(screen, 'Blau')).toHaveText(['Ben'])
  for (const page of [anna, ben, screen]) {
    await page.evaluate(() => Object.assign(window, { notReloaded: true }))
  }

  await chooseLook(anna, 'Trickfilm')

  for (const page of [anna, ben, screen]) {
    await expect(rootOf(page)).toHaveAttribute('data-look', 'animated')
    await expect(page.getByTestId('look-backdrop')).toHaveAttribute('data-backdrop', 'animated')
    expect(await page.evaluate(() => 'notReloaded' in window)).toBe(true)
  }
})

test('a phone that joins a room in Trickfilm later shows Trickfilm from the join page on, and Pixel returns once the room admin chooses it again', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await chooseLook(anna, 'Trickfilm')

  await followInvitation(ben, anna)

  await expect(rootOf(ben)).toHaveAttribute('data-look', 'animated')
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(ben, 'Blau')).toHaveText(['Ben'])
  await expect(rootOf(ben)).toHaveAttribute('data-look', 'animated')

  await chooseLook(anna, 'Pixel')

  await expect(rootOf(ben)).toHaveAttribute('data-look', 'pixel')
})

test('a player without the role room admin finds no choice of the look of the room', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(ben, 'Blau')).toHaveText(['Ben'])

  await expect(ben.getByRole('button', { name: 'Admin-Menü' })).toHaveCount(0)
  await expect(ben.getByRole('radio', { name: 'Trickfilm' })).toHaveCount(0)
})
