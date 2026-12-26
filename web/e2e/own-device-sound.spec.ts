import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { installFakeAudioContext, namesOf } from '../src/test/FakeAudioContext'
import {
  addTestRound,
  closeOpenDevices,
  device,
  followInvitation,
  joinRoom,
  openRoom,
  playersIn,
  pressInMenu,
  startEvening,
} from './lobby'

test.afterEach(closeOpenDevices)

const TURN_ON = 'Show-Klänge einschalten'
const TURN_OFF = 'Show-Klänge ausschalten'

const soundsOn = async (page: Page) => namesOf(await page.evaluate(() => window.playedSounds))
const buzzesOn = async (page: Page) =>
  (await soundsOn(page)).filter((sound) => sound === 'buzzer').length

test('without a television each player switches the show sounds on for their own device', async ({
  browser,
}) => {
  const [anna, ben] = await Promise.all(
    [{ width: 1366, height: 768 }, undefined].map(async (viewport) => {
      const context = await device(browser, viewport && { viewport })
      await context.addInitScript(installFakeAudioContext, { startsRunning: true })
      return context.newPage()
    }),
  )
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await addTestRound(anna, 10)

  await anna.getByRole('button', { name: TURN_ON }).click()
  await expect(anna.getByRole('button', { name: TURN_OFF })).toBeVisible()
  await startEvening(anna)
  await expect.poll(() => soundsOn(anna)).toContain('roundStart')
  await ben.getByRole('button', { name: 'Buzzer' }).click()

  await expect.poll(() => buzzesOn(anna)).toBe(1)
  expect(await soundsOn(ben)).toEqual([])
})

test('a phone has the switch in its menu and remembers the choice over a reload', async ({
  browser,
}) => {
  const context = await device(browser)
  await context.addInitScript(installFakeAudioContext, { startsRunning: false })
  const anna = await context.newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await pressInMenu(anna, TURN_ON)

  await anna.reload()

  await anna.getByRole('button', { name: 'Admin-Menü' }).click()
  await expect(anna.getByRole('button', { name: TURN_OFF })).toBeVisible()
  expect((await new AxeBuilder({ page: anna }).analyze()).violations).toEqual([])
})
