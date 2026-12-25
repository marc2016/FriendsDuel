import { expect, test } from '@playwright/test'
import { expectTextContrastOfAtLeast4_5 } from './helpers'
import {
  chooseLook,
  closeOpenDevices,
  closeSettings,
  followInvitation,
  joinRoom,
  openRoom,
  openSettings,
  phone,
  roundStartBandOf,
  startEvening,
} from './lobby'

test.afterEach(closeOpenDevices)

const PHONE = { viewport: { width: 390, height: 844 } }

test('in Trickfilm a playing field takes the look, and the hints between the buttons are readable', async ({
  browser,
}) => {
  test.slow()
  const anna = await phone(browser, PHONE)
  const ben = await phone(browser, PHONE)
  const faults: string[] = []
  anna.on('pageerror', ({ message }) => faults.push(message))
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  const menu = await openSettings(anna, 'Playlist')
  await menu.getByRole('button', { name: 'Nacht im Museum hinzufügen' }).click()
  await closeSettings(anna)
  await chooseLook(anna, 'Trickfilm')
  await startEvening(anna)

  // Chance decides who sneaks and who guards; each has a hint of their own.
  const hint = anna.getByText(/^(3 Sekunden halten|Leuchte eine Sekunde lang)/)
  await expect(hint).toBeVisible({ timeout: 20_000 })
  const plan = anna.getByRole('img', { name: 'Kleiner Plan' })
  await expect(plan).toBeVisible()
  expect(await plan.getAttribute('shape-rendering')).toBeNull()
  await expect(anna.locator('canvas').first()).toBeVisible()
  await expect(roundStartBandOf(anna)).toHaveCount(0, { timeout: 10_000 })
  await expectTextContrastOfAtLeast4_5(anna)

  // The look may change while everybody plays; the field starts again with the other pictures.
  await chooseLook(anna, 'Pixel')
  await expect(plan).toHaveAttribute('shape-rendering', 'crispEdges')
  await expect(anna.locator('canvas').first()).toBeVisible()
  expect(faults).toEqual([])
})
