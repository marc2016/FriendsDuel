import { expect, test, type Page } from '@playwright/test'
import {
  closeOpenDevices,
  closeSettings,
  device,
  followInvitation,
  joinRoom,
  openRoom,
  openSettings,
  phone,
  playersIn,
  playlistOf,
  watchOn,
  startEvening,
} from './lobby'

test.afterEach(closeOpenDevices)

const TELEVISION = { viewport: { width: 1920, height: 1080 } }

async function addMajorityWins(page: Page) {
  const menu = await openSettings(page, 'Playlist')
  const entries = menu.getByRole('listitem')
  const entriesBefore = await entries.count()
  await menu.getByRole('button', { name: 'Mehrheit gewinnt hinzufügen' }).click()
  await expect(entries).toHaveCount(entriesBefore + 1)
  await closeSettings(page)
}

async function expectRoundViewWithoutScrolling(screen: Page) {
  const overflow = await screen.evaluate(() => ({
    down: document.documentElement.scrollHeight - document.documentElement.clientHeight,
    across: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  }))
  expect(overflow).toEqual({ down: 0, across: 0 })
  const roundView = screen.getByTestId('round-view')
  await expect(roundView).toBeInViewport({ ratio: 1 })
  const shown = await roundView.evaluate((view) => {
    const box = view.getBoundingClientRect()
    // On the broad wall the lamps at the desks tell who is done, the list is for screen readers.
    const pieces = Array.from(view.querySelectorAll('h2, h3, li')).filter(
      (piece) => piece.parentElement!.clientWidth > 1,
    )
    return pieces.every((piece) => {
      const pieceBox = piece.getBoundingClientRect()
      return pieceBox.top >= box.top && pieceBox.bottom <= box.bottom
    })
  })
  expect(shown).toBe(true)
}

async function answer(page: Page, text: string) {
  await page.getByPlaceholder('Deine Antwort').fill(text)
  await page.getByRole('button', { name: 'Abschicken' }).click()
}

test('three phones without a main screen answer a question of majority wins, see the groups and points of the reveal and the new points after the room admin merges two groups', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  const carla = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Rot')
  await followInvitation(carla, anna)
  await joinRoom(carla, 'Carla', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Carla'])
  await addMajorityWins(anna)
  await expect(playlistOf(carla).getByRole('listitem')).toHaveText([
    /Mehrheit gewinnt.*5 Fragen · alle Pakete · 30 s · 12 Punkte/,
  ])

  await startEvening(anna)

  for (const page of [anna, ben, carla]) {
    await expect(page.getByText('Frage 1 von 5')).toBeVisible()
  }
  await answer(anna, 'Zzzz Eins')
  await expect(anna.getByText('Deine Antwort: Zzzz Eins')).toBeVisible()
  await expect(anna.getByPlaceholder('Deine Antwort')).toBeHidden()
  // Under a long question the figures step aside on a phone, and their lamps with them.
  await expect(ben.getByTestId('done-lamp').first()).toHaveAttribute('data-done', 'true')
  await expect(carla.getByText('1 von 2 fertig')).toBeVisible()
  await answer(ben, 'zzzz eins!')
  await answer(carla, 'Zzzz Zwei')

  for (const page of [anna, ben, carla]) {
    const groups = page.getByRole('list', { name: 'Antwortgruppen' }).locator('> li')
    await expect(groups).toHaveCount(2)
    await expect(groups.first().getByRole('heading')).toHaveText('Zzzz Eins')
    await expect(groups.first()).toContainText('Mehrheit')
    await expect(groups.nth(1).getByRole('heading')).toHaveText('Zzzz Zwei')
    await expect(page.getByText('Punkte dieser Frage: Rot 12 · Blau 0')).toBeVisible()
  }

  for (const page of [ben, carla]) {
    await expect(page.getByRole('button', { name: 'Zzzz Eins' })).toBeHidden()
  }
  await anna.getByRole('button', { name: 'Zzzz Eins' }).click()
  await expect(anna.getByText('Tippe die Gruppe an, die dazugehört.')).toBeVisible()
  await anna.getByRole('button', { name: 'Zzzz Zwei' }).click()

  for (const page of [anna, ben, carla]) {
    const groups = page.getByRole('list', { name: 'Antwortgruppen' }).locator('> li')
    await expect(groups).toHaveCount(1)
    await expect(groups.first()).toContainText('3 Spieler')
    await expect(page.getByText('Punkte dieser Frage: Rot 12 · Blau 12')).toBeVisible()
  }
})

test('a main screen of 1920 × 1080 shows without scrolling first the question and who has answered, then the answer groups by size with the majority in the stage light, without input and without merging', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  const carla = await phone(browser)
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Rot')
  await followInvitation(carla, anna)
  await joinRoom(carla, 'Carla', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Carla'])
  await watchOn(screen, anna)
  await addMajorityWins(anna)

  await startEvening(anna)

  const roundView = screen.getByTestId('round-view')
  await expect(roundView.getByText('Frage 1 von 5')).toBeVisible()
  await expect(roundView.getByRole('heading', { level: 2 })).not.toBeEmpty()
  await answer(anna, 'Zzzz Eins')
  const players = roundView.getByRole('list', { name: 'Spieler' }).getByRole('listitem')
  await expect(players).toHaveText(['Anna✓ hat geantwortet', 'Ben', 'Carla'])
  await expectRoundViewWithoutScrolling(screen)

  await answer(ben, 'zzzz eins!')
  await answer(carla, 'Zzzz Zwei')

  const groups = roundView.getByRole('list', { name: 'Antwortgruppen' }).locator('> li')
  await expect(groups).toHaveCount(2)
  await expect(groups.first().getByRole('heading')).toHaveText('Zzzz Eins')
  await expect(groups.first()).toContainText('Mehrheit')
  await expect(groups.first()).toHaveClass(/panel-lit/)
  await expect(groups.nth(1).getByRole('heading')).toHaveText('Zzzz Zwei')
  await expect(groups.nth(1)).not.toHaveClass(/panel-lit/)
  await expectRoundViewWithoutScrolling(screen)
  await expect(screen.getByRole('button', { name: 'Zzzz Eins' })).toBeHidden()
  await expect(screen.getByRole('textbox')).toHaveCount(0)
})
