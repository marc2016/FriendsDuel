import { expect, test, type Page } from '@playwright/test'
import {
  closeOpenDevices,
  closeSettings,
  device,
  followInvitation,
  joinRoom,
  openRoom,
  openSettings,
  playersIn,
  startEvening,
  watchOn,
  pressInMenu,
} from './lobby'

test.afterEach(closeOpenDevices)

const TELEVISION = { viewport: { width: 1920, height: 1080 } }
const PC = { viewport: { width: 1366, height: 768 } }
const TABLET = { viewport: { width: 820, height: 1180 } }
const PHONE = { viewport: { width: 390, height: 844 } }
const SHOTS = process.env.BREAK_SHOTS

async function shot(page: Page, name: string) {
  if (SHOTS) {
    await page.screenshot({ path: `${SHOTS}/${name}.png` })
  }
}

const breakOf = (page: Page) => page.getByRole('region', { name: 'Pause' })

async function expectInsideTheWindow(page: Page, testId: string) {
  await expect(page.getByTestId(testId)).toBeInViewport({ ratio: 1 })
}

test('when the room admin pauses, every screen shows the talk show corner, and afterwards the game goes on with the input and the time that were left', async ({
  browser,
}) => {
  test.slow()
  const anna = await (await device(browser, PC)).newPage()
  const ben = await (await device(browser, PHONE)).newPage()
  const cleo = await (await device(browser, TABLET)).newPage()
  const television = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Rot')
  await followInvitation(cleo, anna)
  await joinRoom(cleo, 'Cleo', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Cleo'])
  await watchOn(television, anna)
  const menu = await openSettings(anna, 'Playlist')
  await menu.getByRole('button', { name: 'Schätzduell hinzufügen' }).click()
  await closeSettings(anna)
  await startEvening(anna)
  const field = ben.getByPlaceholder('Deine Schätzung')
  await field.fill('42')

  await pressInMenu(anna, 'Anhalten')

  for (const page of [anna, ben, cleo, television]) {
    await expect(breakOf(page).getByRole('status')).toHaveText('Das Spiel ist angehalten.')
    await expect(page.getByTestId('break-sentence')).toHaveText(
      'Kleine Pause! Kommt alle mit aufs Sofa.',
    )
  }
  await shot(television, 'tv-break-walk-over')
  await expect(breakOf(ben).getByText('Anna macht gleich weiter.')).toBeVisible()
  // Reporting a problem is all that he can do (issue 343).
  await expect(breakOf(ben).getByRole('button')).toHaveCount(1)
  await expect(breakOf(ben).getByRole('button', { name: /^(Menü|Problem melden)$/ })).toBeVisible()
  await expect(field).toBeHidden()
  const seats = (page: Page) => page.getByRole('list', { name: 'Auf den Sofas' })
  await expect(seats(television).getByRole('listitem')).toHaveText(['Anna', 'Ben', 'Cleo'])
  await expect(seats(ben).getByRole('listitem')).toHaveText(['Anna', 'Ben'])
  await expect(seats(cleo).getByRole('listitem')).toHaveText(['Anna', 'Ben', 'Cleo'])
  await expect(seats(anna).getByRole('listitem')).toHaveCount(3)
  for (const [page, name] of [
    [anna, 'pc-break'],
    [ben, 'phone-break'],
    [cleo, 'tablet-break'],
    [television, 'tv-break'],
  ] as const) {
    await shot(page, name)
    await expectInsideTheWindow(page, 'break-sentence')
    await expectInsideTheWindow(page, 'break-strip')
  }
  const left = /noch (\d+) s/.exec(await breakOf(television).innerText())![1]

  await breakOf(anna).getByRole('button', { name: 'Fortsetzen' }).click()

  await expect(television.getByTestId('break-sentence')).toHaveText(
    'Weiter geht’s! Alle zurück an die Plätze.',
  )
  await expect(breakOf(anna).getByRole('button', { name: 'Fortsetzen' })).toBeDisabled()
  await expect(breakOf(television)).toHaveCount(0)
  const running = await television.getByRole('timer', { name: 'Restzeit' }).innerText()
  expect(Number.parseInt(running)).toBeGreaterThanOrEqual(Number(left) - 2)
  await expect(field).toHaveValue('42')
  await expect(field).toBeEditable()
})

test('on the phone of the room admin the button to go on is large and in reach', async ({
  browser,
}) => {
  const anna = await (await device(browser, PHONE)).newPage()
  const ben = await (await device(browser, PHONE)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  const menu = await openSettings(anna, 'Playlist')
  await menu.getByRole('button', { name: 'Schätzduell hinzufügen' }).click()
  await closeSettings(anna)
  await startEvening(anna)

  await pressInMenu(anna, 'Anhalten')

  const goOn = breakOf(anna).getByRole('button', { name: 'Fortsetzen' })
  await expect(goOn).toBeInViewport({ ratio: 1 })
  expect((await goOn.boundingBox())!.width).toBeGreaterThan(300)
  await expect(anna.getByRole('list', { name: 'Auf den Sofas' })).toBeVisible()
  await shot(anna, 'phone-break-admin')
  await goOn.click()
  await expect(breakOf(ben)).toHaveCount(0)
  await expect(ben.getByPlaceholder('Deine Schätzung')).toBeEditable()
})
