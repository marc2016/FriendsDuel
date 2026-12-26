import { expect, test } from '@playwright/test'
import { ACCEPTED_AI_KEY } from './fakeTmdb'
import {
  addSurveyBoard,
  closeOpenDevices,
  closeSettings,
  device,
  followInvitation,
  joinRoom,
  openRoom,
  openSettings,
  phone,
  playersIn,
  showOnPhonesToo,
  startEvening,
  watchOn,
} from './lobby'

// The browser plays a beep as microphone and allows every page to listen to it.
test.use({
  launchOptions: {
    args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'],
  },
})
test.afterEach(closeOpenDevices)

test('a player speaks the answer after the buzz, and everybody reads what was understood', async ({
  browser,
}) => {
  test.slow()
  const anna = await phone(browser)
  const ben = await phone(browser)
  const screen = await (
    await device(browser, { viewport: { width: 1920, height: 1080 } })
  ).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await watchOn(screen, anna)

  const settings = await openSettings(anna, 'Spieler')
  const gemini = settings.getByRole('listitem', { name: 'Google (Gemini)' })
  await gemini.getByRole('button', { name: /eintragen/ }).click()
  await gemini.getByLabel('API-Schlüssel').fill(ACCEPTED_AI_KEY)
  await gemini.getByRole('button', { name: 'Prüfen und speichern' }).click()
  await expect(settings.getByText('KI-Bots denken mit Google (Gemini).')).toBeVisible()
  await closeSettings(anna)
  await addSurveyBoard(anna, { questions: 1, boardSize: 5, stealEnabled: false })
  await startEvening(anna)
  await showOnPhonesToo(anna, ben)

  await anna.getByRole('button', { name: 'Buzzer' }).click()
  await expect(anna.getByText(/Die Aufnahme geht an Google \(Gemini\)/)).toBeInViewport()
  expect(
    await anna.evaluate(() => document.documentElement.scrollHeight - window.innerHeight),
  ).toBeLessThanOrEqual(0)
  const field = (await anna.getByRole('textbox', { name: 'Antwort' }).boundingBox())!
  const microphone = anna.getByRole('button', { name: 'Antwort sprechen' })
  expect((await microphone.boundingBox())!.x).toBeGreaterThan(field.x + field.width / 2)
  await microphone.click()
  await expect(anna.getByRole('status').getByText('Ich höre zu …')).toBeVisible()
  await anna.waitForTimeout(1000)
  await anna.getByRole('button', { name: 'Fertig' }).click()

  for (const page of [anna, ben, screen]) {
    await expect(page.getByText(/^Anna: „Zzzz Quatsch“/)).toBeVisible()
  }
})
