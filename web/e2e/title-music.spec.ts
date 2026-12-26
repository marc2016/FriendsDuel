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
  startEvening,
} from './lobby'

test.afterEach(closeOpenDevices)

const muteOn = (page: Page) => page.getByRole('button', { name: 'Musik stumm schalten' })
const unmuteOn = (page: Page) => page.getByRole('button', { name: 'Musik einschalten' })
const openAudioOn = (page: Page) => page.evaluate(() => window.openAudioContexts)
const soundsOn = async (page: Page) => namesOf(await page.evaluate(() => window.playedSounds))

test('the title music starts with the first action, without a complaint of the browser', async ({
  page,
}) => {
  const complaints: string[] = []
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type())) complaints.push(message.text())
  })
  const running = () =>
    page.evaluate(() =>
      (window as unknown as { opened: AudioContext[] }).opened.map((c) => c.state),
    )
  await page.addInitScript(() => {
    const opened: AudioContext[] = []
    Object.assign(window, { opened })
    window.AudioContext = class extends AudioContext {
      constructor() {
        super()
        opened.push(this)
      }
    }
  })
  await page.goto('/')
  await expect(muteOn(page)).toBeVisible()
  expect(await running()).toEqual([])

  await page.keyboard.press('Tab')

  await expect.poll(running).toEqual(['running'])
  expect(complaints).toEqual([])
})

test('the choice to mute the music works with the keyboard and survives a reload', async ({
  page,
}) => {
  await page.addInitScript(installFakeAudioContext, { startsRunning: true })
  await page.goto('/')
  await muteOn(page).focus()
  await page.keyboard.press('Enter')
  await expect(unmuteOn(page)).toBeVisible()
  expect(await soundsOn(page)).toEqual([])

  await page.reload()
  await page.getByLabel('Spitzname').click()
  await expect(unmuteOn(page)).toBeVisible()
  expect(await openAudioOn(page)).toBe(0)
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])

  await unmuteOn(page).press('Space')
  await expect.poll(() => soundsOn(page)).toEqual(['music'])
})

test('at the table only the phone that opened the room plays on, until the game starts', async ({
  browser,
}) => {
  const [anna, ben, television] = await Promise.all(
    [0, 1, 2].map(async () => {
      const context = await device(browser)
      await context.addInitScript(installFakeAudioContext, { startsRunning: true })
      return context.newPage()
    }),
  )
  await openRoom(anna, 'Anna', 'Rot')
  await expect(playersIn(anna, 'Rot')).toHaveText(['Anna'])
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await followInvitation(television, anna)
  await television.getByRole('button', { name: 'Zuschauen' }).click()
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])

  await expect(muteOn(anna)).toBeVisible()
  expect(await soundsOn(anna)).toEqual(['music'])
  await expect(muteOn(ben)).toHaveCount(0)
  expect(await soundsOn(ben)).toEqual([])
  await expect(muteOn(television)).toHaveCount(0)
  expect(await soundsOn(television)).not.toContain('music')

  await addTestRound(anna, 10)
  await startEvening(anna)

  await expect(muteOn(anna)).toHaveCount(0)
  await expect.poll(() => openAudioOn(anna)).toBe(0)
})
