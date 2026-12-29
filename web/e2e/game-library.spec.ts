import { expect, test } from '@playwright/test'
import {
  closeOpenDevices,
  device,
  followInvitation,
  roomCode,
  joinRoom,
  phone,
  playersIn,
  playlistOf,
  pressInMenu,
} from './lobby'

test.afterEach(closeOpenDevices)

test('a visitor opens a quick game from the library and a friend joins by its link', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)

  await anna.goto('/')
  await anna.getByRole('link', { name: 'Spielebibliothek' }).click()
  await anna.getByRole('link', { name: /Schätzduell/ }).click()
  await expect(anna).toHaveURL('/spiele/estimationDuel')
  await anna.getByRole('textbox', { name: 'Du spielst als' }).fill('Anna')
  await anna.getByRole('button', { name: 'Schnelles Spiel eröffnen' }).click()

  await expect(roomCode(anna)).toBeVisible()
  await expect(playlistOf(anna)).toContainText('Schätzduell')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
})

test('a visitor is in a game with bots at once and comes back to the game afterwards', async ({
  browser,
}) => {
  const anna = await phone(browser)

  await anna.goto('/spiele/estimationDuel')
  await anna.getByLabel('Anzahl Bots').fill('2')
  await anna.getByRole('button', { name: 'Mit Bots starten' }).click()

  // The example on the page of the game shows „Frage 1 von 5“ as well, only a running game has the menu.
  const menu = anna.getByRole('button', { name: 'Admin-Menü' })
  await expect(menu).toBeVisible()
  await anna.reload()
  await expect(menu).toBeVisible()
  await expect(anna.getByText(/^Frage 1 von 5/)).toBeVisible()

  await pressInMenu(anna, 'Runde überspringen')
  await anna.getByRole('button', { name: 'Zurück in die Lobby' }).click()
  await anna.getByRole('button', { name: 'Raum verlassen' }).click()
  await expect(anna.getByRole('heading', { name: 'Schätzduell' })).toBeVisible()
})

test('the admin changes the game in the lobby, during a game and after it', async ({ browser }) => {
  test.slow()
  const anna = await phone(browser)
  const ben = await phone(browser)
  const changeTo = async (name: RegExp) => {
    await pressInMenu(anna, 'Spiel wechseln')
    await anna.getByRole('dialog', { name: 'Spiel wechseln' }).getByRole('button', { name }).click()
    await expect(anna.getByRole('dialog')).toHaveCount(0)
  }

  await anna.goto('/spiele/estimationDuel')
  await anna.getByRole('button', { name: 'Schnelles Spiel eröffnen' }).click()
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await changeTo(/Tipp-Rennen/)
  await expect(playlistOf(ben)).toContainText('Tipp-Rennen')
  await expect(ben.getByRole('button', { name: 'Spiel wechseln' })).toHaveCount(0)
  await changeTo(/Schätzduell/)

  await anna.getByRole('button', { name: 'Abend starten' }).click()
  await anna.getByRole('button', { name: 'Nächste Runde starten' }).click()
  await expect(ben.getByText(/^Frage 1 von 5/)).toBeVisible()

  await changeTo(/Mehrheit/)
  await expect(ben.getByText(/Mehrheit/).first()).toBeVisible()
  await ben.getByRole('button', { name: 'Annehmen' }).click()
  await anna.getByRole('button', { name: 'Annehmen' }).click()
  await pressInMenu(anna, 'Runde überspringen')

  await expect(anna.getByRole('button', { name: 'Zurück in die Lobby' })).toBeVisible()
  await changeTo(/Schätzduell/)
  await expect(ben.getByRole('button', { name: 'Annehmen' })).toBeVisible()
})

test('a visitor finds games by level and name, also after a look at one of them', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const cards = anna.getByRole('list', { name: 'Spiele' }).getByRole('listitem')

  await anna.goto('/spiele')
  await anna.getByRole('button', { name: 'Experte' }).click()
  await expect(cards).toHaveCount(2)
  await expect(cards.filter({ hasText: 'Insel-Duell' })).toBeVisible()

  await cards.filter({ hasText: 'Turmverteidigung' }).getByRole('link').click()
  await expect(anna.getByRole('region', { name: 'Über das Spiel' })).toContainText('Experte')
  await anna.getByRole('link', { name: 'Alle Spiele' }).click()
  await expect(cards).toHaveCount(2)

  await anna.getByRole('button', { name: 'Alle', exact: true }).click()
  await anna.getByRole('searchbox', { name: 'Spiel suchen' }).fill('schatz')
  await expect(cards).toHaveCount(1)
  await expect(cards).toContainText('Schätzduell')
})

for (const [screen, viewport] of Object.entries({
  PC: { width: 1440, height: 900 },
  tablet: { width: 820, height: 1180 },
})) {
  test(`both columns of the details stand in line on a ${screen}`, async ({ browser }) => {
    const anna = await phone(browser, { viewport })
    await anna.goto('/spiele/estimationDuel')

    const left = anna.getByRole('region', { name: 'So geht’s' })
    const right = anna.getByRole('form', { name: 'Allein mit Bots' })
    await expect(right).toBeVisible()
    const bottom = async (of: typeof left) => {
      const box = (await of.boundingBox())!
      return box.y + box.height
    }
    expect(Math.abs((await bottom(left)) - (await bottom(right)))).toBeLessThanOrEqual(1)
  })
}

test('a visitor plays tower defense against a bot that has a field, builds and attacks', async ({
  browser,
}) => {
  test.slow()
  const anna = await phone(browser)

  await anna.goto('/spiele/towerDefense')
  await anna.getByLabel('Anzahl Bots').fill('1')
  await anna.getByRole('button', { name: 'Mit Bots starten' }).click()
  await expect(anna.getByRole('button', { name: 'Admin-Menü' })).toBeVisible()

  await expect(anna.getByTestId('field-team:BLUE')).toBeVisible()
  await anna.getByRole('button', { name: /^Monster/ }).click()
  await expect(anna.getByTestId('field-team:BLUE').getByTestId('monster').first()).toBeVisible()

  // The bot builds twice and saves up before it sends its first wave.
  await expect(anna.getByTestId('field-team:RED').getByTestId('monster').first()).toBeVisible({
    timeout: 60_000,
  })
})

for (const width of [320, 390, 768]) {
  test(`the longest names of games stay inside their panel on a screen of ${width} px`, async ({
    browser,
  }) => {
    const page = await (await device(browser, { viewport: { width, height: 844 } })).newPage()
    for (const [id, name] of [
      ['towerDefense', 'Turmverteidigung'],
      ['reactionRound', 'Reaktionsrunde'],
    ]) {
      await page.goto(`/spiele/${id}`)
      const heading = page.getByRole('heading', { level: 1, name })
      await expect(heading).toBeVisible()
      const { over, scrolls } = await heading.evaluate((element) => ({
        over: element.scrollWidth - element.clientWidth,
        scrolls: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      }))
      expect({ over, scrolls }).toEqual({ over: 0, scrolls: 0 })
    }
  })
}
