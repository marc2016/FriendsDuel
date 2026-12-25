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

async function addEstimationDuel(page: Page) {
  const menu = await openSettings(page, 'Playlist')
  const entries = menu.getByRole('listitem')
  const entriesBefore = await entries.count()
  await menu.getByRole('button', { name: 'Schätzduell hinzufügen' }).click()
  await expect(entries).toHaveCount(entriesBefore + 1)
  await closeSettings(page)
}

async function expectNoScrolling(page: Page) {
  const overflow = await page.evaluate(() => ({
    down: document.documentElement.scrollHeight - document.documentElement.clientHeight,
    across: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  }))
  expect(overflow).toEqual({ down: 0, across: 0 })
}

async function expectRoundViewWithoutScrolling(screen: Page) {
  await expectNoScrolling(screen)
  await expect(screen.getByTestId('round-view')).toBeInViewport({ ratio: 1 })
}

async function estimate(page: Page, digits: string) {
  await page.getByPlaceholder('Deine Schätzung').pressSequentially(digits)
  await page.getByRole('button', { name: 'Abschicken' }).click()
}

async function twoPlayers(browser: Parameters<typeof phone>[0]) {
  const anna = await phone(browser)
  const ben = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  return { anna, ben }
}

test('two phones without a main screen estimate a question in the number field, see the reveal on the number line and the points', async ({
  browser,
}) => {
  const { anna, ben } = await twoPlayers(browser)
  await addEstimationDuel(anna)
  await expect(playlistOf(ben).getByRole('listitem')).toHaveText([
    /Schätzduell.*5 Fragen · alle Pakete · 30 s · 10 Punkte · Bonus 5/,
  ])

  await startEvening(anna)

  for (const page of [anna, ben]) {
    await expect(page.getByText(/^Frage 1 von 5/)).toBeVisible()
  }
  const field = anna.getByPlaceholder('Deine Schätzung')
  await expect(field).toHaveAttribute('inputmode', 'numeric')
  await field.pressSequentially('2400000')
  await expect(field).toHaveValue('2.400.000')
  await anna.getByRole('button', { name: 'Abschicken' }).click()
  // The question is drawn at random; a year is shown without thousands points.
  await expect(anna.getByRole('region', { name: 'Runde', exact: true })).toContainText(
    /Deine Schätzung: 2\.?400\.?000/,
  )
  await expect(field).toBeHidden()
  await expect(anna.getByText('Warten auf Ben')).toBeVisible()
  // Under a long question the figures step aside on a phone, and their lamps with them.
  await expect(ben.getByTestId('done-lamp')).toHaveAttribute('data-done', 'false')
  await expect(ben.getByText('1 von 1 fertig')).toBeVisible()
  await expect(ben.getByText(/2\.?400\.?000/)).toHaveCount(0)

  await estimate(ben, '1')

  for (const page of [anna, ben]) {
    await expect(page.getByRole('figure', { name: 'Zahlenstrahl' })).toBeVisible()
    const estimates = page
      .getByRole('list', { name: 'Schätzungen', exact: true })
      .getByRole('listitem')
    await expect(estimates).toHaveCount(2)
    await expect(estimates.first()).toContainText('Am nächsten')
    await expect(
      page.getByRole('figure', { name: 'Zahlenstrahl' }).getByRole('img', { name: 'Anna' }),
    ).toBeVisible()
    await expect(page.getByText(/^Quelle:/)).toBeVisible()
    await expect(page.getByText(/Punkte dieser Runde: Rot 1?0 · Blau 1?0/)).toBeVisible()
  }
})

test('a rejected estimate stays in the number field with points', async ({ browser }) => {
  const { anna } = await twoPlayers(browser)
  await addEstimationDuel(anna)
  await startEvening(anna)

  await estimate(anna, '1000000000000')

  await expect(anna.getByText('Die Zahl ist zu groß.')).toBeVisible()
  await expect(anna.getByPlaceholder('Deine Schätzung')).toHaveValue('1.000.000.000.000')
})

test('a main screen of 1920 × 1080 shows without scrolling first the question and who has estimated, then the number line with every estimate and the right number, without input', async ({
  browser,
}) => {
  const { anna, ben } = await twoPlayers(browser)
  const screen = await (await device(browser, TELEVISION)).newPage()
  await watchOn(screen, anna)
  await addEstimationDuel(anna)

  await startEvening(anna)

  const roundView = screen.getByTestId('round-view')
  await expect(roundView.getByText(/^Frage 1 von 5/)).toBeVisible()
  await expect(roundView.getByRole('heading', { level: 2 })).not.toBeEmpty()
  await estimate(anna, '1500')
  await expect(roundView.getByRole('list', { name: 'Spieler' }).getByRole('listitem')).toHaveText([
    /^Anna✓ hat geschätzt$/i,
    /^Ben$/i,
  ])
  await expectRoundViewWithoutScrolling(screen)

  await estimate(ben, '3000')

  await expect(roundView.getByRole('figure', { name: 'Zahlenstrahl' })).toBeVisible()
  await expect(roundView.getByTestId('answer-mark')).toBeVisible()
  await expect(
    roundView.getByRole('list', { name: 'Schätzungen', exact: true }).getByRole('listitem'),
  ).toHaveCount(2)
  await expect(roundView.getByText(/^Quelle:/)).toBeVisible()
  await expectRoundViewWithoutScrolling(screen)
  await expect(screen.getByRole('textbox')).toHaveCount(0)
})

test('the own screen of a laptop shows question, field and both teams, then the reveal, without scrolling', async ({
  browser,
}) => {
  const laptop = { viewport: { width: 1366, height: 768 } }
  const anna = await phone(browser, laptop)
  const ben = await phone(browser, laptop)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await addEstimationDuel(anna)
  await startEvening(anna)

  const panel = anna.getByTestId('studio-wall')
  await expect(anna.getByTestId('footer-bar').getByPlaceholder('Deine Schätzung')).toBeVisible()
  const desk = (team: string) =>
    anna.getByRole('region', { name: `Team ${team}`, exact: true }).getByTestId('podium-desk')
  const [red, blue, around] = await Promise.all(
    [desk('Rot'), desk('Blau'), panel].map(async (part) => (await part.boundingBox())!),
  )
  expect(Math.abs(red.y - blue.y)).toBeLessThanOrEqual(1)
  expect(Math.abs(red.x - around.x)).toBeLessThanOrEqual(1)
  expect(Math.abs(blue.x + blue.width - around.x - around.width)).toBeLessThanOrEqual(1)
  await expectNoScrolling(anna)

  await estimate(anna, '1500')
  await expect(anna.getByText('Warten auf Ben')).toBeVisible()
  await expectNoScrolling(anna)

  await estimate(ben, '3000')
  await expect(anna.getByRole('figure', { name: 'Zahlenstrahl' })).toBeVisible()
  await expectNoScrolling(anna)
})
