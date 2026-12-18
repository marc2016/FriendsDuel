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
} from './lobby'

test.afterEach(closeOpenDevices)

const TELEVISION = { viewport: { width: 1920, height: 1080 } }

async function addUndercover(page: Page) {
  const menu = await openSettings(page, 'Playlist')
  const entries = menu.getByRole('listitem')
  const entriesBefore = await entries.count()
  await menu.getByLabel('Rundentyp').selectOption({ label: 'Undercover' })
  await menu.getByRole('button', { name: 'Zur Playlist hinzufügen' }).click()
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
    return Array.from(view.querySelectorAll('h2, li, p')).every((piece) => {
      const pieceBox = piece.getBoundingClientRect()
      return pieceBox.top >= box.top - 1 && pieceBox.bottom <= box.bottom + 1
    })
  })
  expect(shown).toBe(true)
}

async function wordOn(page: Page) {
  const label = await page.getByRole('button', { name: /^Dein Wort: / }).getAttribute('aria-label')
  return label!.replace('Dein Wort: ', '')
}

test('four phones and a main screen play a pass of Undercover: clues in turn, a secret vote, the guess of the unmasked spy and the reveal, and the main screen shows no word before it', async ({
  browser,
}) => {
  test.setTimeout(120_000)
  const anna = await phone(browser)
  const ben = await phone(browser)
  const carla = await phone(browser)
  const dirk = await phone(browser)
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Rot')
  await followInvitation(carla, anna)
  await joinRoom(carla, 'Carla', 'Blau')
  await followInvitation(dirk, anna)
  await joinRoom(dirk, 'Dirk', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Carla', 'Dirk'])
  await watchOn(screen, anna)
  await addUndercover(anna)
  await expect(playlistOf(dirk).getByRole('listitem')).toHaveText([
    /Undercover.*2 Wortpaare · alle Pakete · 2 Hinweisrunden · 30 s je Hinweis · 45 s Abstimmung · 20 Punkte/,
  ])

  await anna.getByRole('button', { name: 'Abend starten' }).click()

  const players: Record<string, Page> = { Anna: anna, Ben: ben, Carla: carla, Dirk: dirk }
  const words: Record<string, string> = {}
  for (const [name, page] of Object.entries(players)) {
    await expect(page.getByText('Wortpaar 1 von 2')).toBeVisible()
    words[name] = await wordOn(page)
  }
  const counts = Object.values(words).reduce<Record<string, number>>(
    (seen, word) => ({ ...seen, [word]: (seen[word] ?? 0) + 1 }),
    {},
  )
  const majorityWord = Object.keys(counts).find((word) => counts[word] === 3)!
  const spy = Object.keys(words).find((name) => words[name] !== majorityWord)!
  const roundView = screen.getByTestId('round-view')
  await expect(roundView.getByRole('heading', { name: 'Merkt euch euer Wort!' })).toBeVisible()

  const order = ['Anna', 'Carla', 'Ben', 'Dirk'] as const
  for (const clueRound of [1, 2]) {
    for (const name of order) {
      const page = players[name]
      await expect(
        roundView.getByRole('heading', { name: `${name} gibt einen Hinweis` }),
      ).toBeVisible({
        timeout: 15_000,
      })
      await expect(page.getByText('Du bist dran: Gib einen Hinweis zu deinem Wort.')).toBeVisible()
      await page.getByPlaceholder('Dein Hinweis').fill(`Spur${clueRound}${name}`)
      await page.getByRole('button', { name: 'Abschicken' }).click()
      await expect(roundView.getByText(`Spur${clueRound}${name}`)).toBeVisible()
    }
  }
  await expectRoundViewWithoutScrolling(screen)

  await expect(
    roundView.getByRole('heading', { name: 'Wer ist der Spion? Stimmt ab!' }),
  ).toBeVisible()
  for (const [name, page] of Object.entries(players)) {
    const choices = page.getByRole('list', { name: 'Abstimmung' }).getByRole('button')
    await expect(choices).toHaveCount(3)
    await expect(choices.filter({ hasText: name })).toHaveCount(0)
  }
  for (const [name, page] of Object.entries(players)) {
    if (name !== spy) {
      await page
        .getByRole('list', { name: 'Abstimmung' })
        .getByRole('button', { name: spy })
        .click()
      await expect(page.getByText(`Du hast für ${spy} gestimmt.`)).toBeVisible()
    }
  }
  await expect(roundView.getByText('hat abgestimmt')).toHaveCount(3)
  await expect(roundView).not.toContainText(majorityWord)
  await expect(roundView).not.toContainText(words[spy])
  const someoneElse = order.find((name) => name !== spy)!
  await players[spy]
    .getByRole('list', { name: 'Abstimmung' })
    .getByRole('button', { name: someoneElse })
    .click()

  await expect(
    roundView.getByRole('heading', {
      name: `${spy} ist entlarvt! Errät der Spion das Wort der Mehrheit?`,
    }),
  ).toBeVisible()
  await expect(roundView).not.toContainText(majorityWord)
  await players[spy].getByRole('textbox', { name: 'Wort der Mehrheit' }).fill(majorityWord)
  await players[spy].getByRole('button', { name: 'Raten' }).click()

  const reveal = roundView.getByRole('region', { name: 'Auflösung' })
  await expect(reveal.getByText(`${spy} war der Spion`)).toBeVisible()
  await expect(reveal.getByText(majorityWord, { exact: true })).toBeVisible()
  await expect(reveal.getByText(words[spy], { exact: true })).toBeVisible()
  await expect(reveal.getByText(`${spy}: 3 Stimmen`)).toBeVisible()
  await expect(reveal.getByText(/\(richtig\)/)).toBeVisible()
  await expectRoundViewWithoutScrolling(screen)
  for (const page of Object.values(players)) {
    await expect(page.getByText(`${spy} war der Spion`)).toBeVisible()
  }
  await expect(screen.getByRole('textbox')).toHaveCount(0)
})
