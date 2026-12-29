import { expect, test, type Browser, type Locator } from '@playwright/test'
import { expectNoHorizontalScrolling } from './helpers'
import {
  closeOpenDevices,
  device,
  finishFigure,
  followInvitation,
  invitationLink,
  joinRoom,
  openFigureDialog,
  openRoom,
  phone,
  playersIn,
  roomCode,
  pressInMenu,
} from './lobby'

test.afterEach(closeOpenDevices)

async function drawingOf(figure: Locator) {
  return figure.evaluate((svg) =>
    Array.from(
      svg.querySelectorAll(
        '[data-testid^="avatar-"]:not([data-testid="avatar-scarf"], [data-testid="avatar-motion"])',
      ),
    )
      .map((part) => part.outerHTML.replace(/clip-path="[^"]*"/g, ''))
      .join(''),
  )
}

async function openRoomAsAnna(browser: Browser) {
  const anna = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await expect(roomCode(anna)).toBeVisible()
  return { anna, code: (await roomCode(anna).textContent())! }
}

test('invitation link and typed code in lower case lead to the same room, and both browsers show the same lobby', async ({
  browser,
}) => {
  const { anna, code } = await openRoomAsAnna(browser)
  const ben = await phone(browser)
  const cleo = await phone(browser)

  await followInvitation(ben, anna)
  await expect(ben.getByRole('heading', { name: `Raum ${code}` })).toBeVisible()
  await expect(ben.getByLabel('Raum-Code')).toHaveCount(0)
  await joinRoom(ben, 'Ben', 'Blau')

  await cleo.goto('/')
  await cleo.getByLabel('Raum-Code').fill(code.toLowerCase())
  await cleo.getByRole('button', { name: 'Raum suchen' }).click()
  await expect(cleo.getByRole('heading', { name: `Raum ${code}` })).toBeVisible()
  await joinRoom(cleo, 'Cleo', 'Rot')

  for (const page of [anna, ben, cleo]) {
    await expect(roomCode(page)).toHaveText(code)
    await expect(playersIn(page, 'Rot')).toHaveText(['Anna', 'Cleo'])
    await expect(playersIn(page, 'Blau')).toHaveText(['Ben'])
  }
})

test('a nickname typed as soon as the invitation link shows a field is kept, because the start page never shows up in between', async ({
  browser,
}) => {
  const { anna, code } = await openRoomAsAnna(browser)
  const marc = await phone(browser)
  await marc.addInitScript(() => {
    const seen = window as Window & { startPageShown?: boolean }
    seen.startPageShown = false
    new MutationObserver(() => {
      const buttons = Array.from(document.querySelectorAll('button'))
      if (buttons.some((button) => button.textContent?.trim() === 'Raum eröffnen')) {
        seen.startPageShown = true
      }
    }).observe(document, { childList: true, subtree: true, characterData: true })
  })

  await marc.goto((await invitationLink(anna).textContent())!, { waitUntil: 'commit' })
  await joinRoom(marc, 'Marc', 'Blau')

  await expect(playersIn(anna, 'Blau')).toHaveText(['Marc'])
  await expect(roomCode(marc)).toHaveText(code)
  await expect(marc.getByText(ALLOWED_LENGTH)).toHaveCount(0)
  expect(
    await marc.evaluate(() => (window as Window & { startPageShown?: boolean }).startPageShown),
  ).toBe(false)
})

test('a figure built when joining appears on the phone of another player and on the television, and is chosen again the next time', async ({
  browser,
}) => {
  const { anna } = await openRoomAsAnna(browser)
  const television = await phone(browser, { viewport: { width: 1920, height: 1080 } })
  await followInvitation(television, anna)
  await television.getByRole('button', { name: 'Zuschauen' }).click()
  const deviceOfBen = await device(browser)
  const ben = await deviceOfBen.newPage()
  await followInvitation(ben, anna)
  await expectNoHorizontalScrolling(ben)

  const kit = await openFigureDialog(ben)
  await expectNoHorizontalScrolling(ben)
  await kit.getByRole('radio', { name: 'Afro' }).check()
  await kit.getByRole('checkbox', { name: 'Sonnenbrille', exact: true }).check()
  await kit.getByRole('radio', { name: 'Latzhose' }).check()
  const builtFigure = await drawingOf(kit.getByRole('img', { name: 'Vorschau' }))
  await finishFigure(ben)
  expect(await drawingOf(ben.getByRole('img', { name: 'Deine Figur' }))).toBe(builtFigure)
  await joinRoom(ben, 'Ben', 'Blau')

  for (const page of [anna, television]) {
    const figureOfBen = page
      .getByRole('region', { name: 'Team Blau' })
      .getByRole('img', { name: 'Ben' })
    await expect(figureOfBen).toBeVisible()
    await expect(figureOfBen.getByTestId('avatar-extra-SUNGLASSES')).toBeVisible()
    expect(await drawingOf(figureOfBen)).toBe(builtFigure)
  }

  await ben.getByRole('button', { name: 'Raum verlassen' }).click()
  const dora = await phone(browser)
  await openRoom(dora, 'Dora', 'Rot')
  const nextEvening = await deviceOfBen.newPage()
  await followInvitation(nextEvening, dora)
  const nextKit = await openFigureDialog(nextEvening)
  await expect(nextKit.getByRole('radio', { name: 'Afro' })).toBeChecked()
  await expect(nextKit.getByRole('radio', { name: 'Latzhose' })).toBeChecked()
  await expect(nextKit.getByRole('checkbox', { name: 'Sonnenbrille', exact: true })).toBeChecked()
})

test('a made-up code, typed or in a link, is answered with a message that leaves both ways out open', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByLabel('Raum-Code').fill('NOROOM')
  await page.getByRole('button', { name: 'Raum suchen' }).click()

  await expect(page.getByRole('alert')).toHaveText(
    'Diesen Raum gibt es nicht. Prüfe den Code oder eröffne selbst einen Raum.',
  )
  await expect(page.getByLabel('Raum-Code')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Raum eröffnen' })).toBeVisible()

  await page.goto('/r/NOROOM')

  await expect(page.getByRole('alert')).toHaveText(
    'Diesen Raum gibt es nicht. Prüfe den Code oder eröffne selbst einen Raum.',
  )
  await expect(page.getByLabel('Raum-Code')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Raum eröffnen' })).toBeVisible()
})

test('a phone with a seat in a quick game follows the link of another room, and each link leads back to its own seat', async ({
  browser,
}) => {
  const marc = await phone(browser)
  await marc.goto('/spiele/estimationDuel')
  await marc.getByRole('textbox', { name: 'Du spielst als' }).fill('Marc')
  await marc.getByRole('button', { name: 'Schnelles Spiel eröffnen' }).click()
  const quickGame = (await invitationLink(marc).textContent())!
  const { anna, code } = await openRoomAsAnna(browser)

  await followInvitation(marc, anna)

  await expect(marc.getByRole('heading', { name: `Raum ${code}` })).toBeVisible()
  await joinRoom(marc, 'Marc', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Marc'])
  await marc.goto(quickGame)
  await expect(playersIn(marc, 'Rot')).toHaveText(['Marc'])
  await expect(marc.getByRole('button', { name: 'Raum verlassen' })).toBeInViewport()
  await marc.getByRole('button', { name: 'Raum verlassen' }).click()
  await expect(marc.getByRole('button', { name: 'Raum eröffnen' })).toBeVisible()
  await marc.goto((await invitationLink(anna).textContent())!)
  await expect(playersIn(marc, 'Blau')).toHaveText(['Marc'])
})

const NAME_TAKEN = 'Dieser Name ist schon vergeben.'
const ALLOWED_LENGTH = 'Der Spitzname muss 2 bis 20 Zeichen lang sein.'

for (const { nickname, reason, message } of [
  { nickname: 'Anna', reason: 'a player in the room has it', message: NAME_TAKEN },
  { nickname: 'anna ', reason: 'a player has it in another spelling', message: NAME_TAKEN },
  { nickname: 'A', reason: 'it is too short', message: ALLOWED_LENGTH },
  { nickname: 'Einundzwanzig Zeichen', reason: 'it is too long', message: ALLOWED_LENGTH },
  { nickname: '   ', reason: 'it consists of spaces only', message: ALLOWED_LENGTH },
]) {
  test(`joining as "${nickname}" is refused because ${reason}`, async ({ browser }) => {
    const { anna, code } = await openRoomAsAnna(browser)
    const visitorPage = await phone(browser)
    await followInvitation(visitorPage, anna)
    await expect(visitorPage.getByRole('alert')).toHaveCount(0)

    await joinRoom(visitorPage, nickname, 'Blau')

    await expect(visitorPage.getByRole('alert')).toHaveText(message)
    await expect(visitorPage.getByRole('heading', { name: `Raum ${code}` })).toBeVisible()
    await expect(anna.getByTestId('nickname')).toHaveText(['Anna'])
  })
}

test('a change of team and leaving the room show up in the other browser at once, and the nickname is free again', async ({
  browser,
}) => {
  const { anna } = await openRoomAsAnna(browser)
  const ben = await phone(browser)
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])

  await pressInMenu(ben, 'Zu Rot wechseln')

  await expect(playersIn(anna, 'Rot')).toHaveText(['Anna', 'Ben'])
  await expect(playersIn(anna, 'Blau')).toHaveCount(0)
  await expect(playersIn(ben, 'Rot')).toHaveText(['Anna', 'Ben'])

  await ben.getByRole('button', { name: 'Raum verlassen' }).click()

  await expect(anna.getByTestId('nickname')).toHaveText(['Anna'])
  await expect(ben.getByRole('button', { name: 'Raum eröffnen' })).toBeVisible()

  const newcomer = await phone(browser)
  await followInvitation(newcomer, anna)
  await joinRoom(newcomer, 'Ben', 'Blau')

  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
})
