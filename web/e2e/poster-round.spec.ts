import { expect, test, type Page } from '@playwright/test'
import { FAKE_MOVIES, FAKE_WESTERN, POSTER_APP_PORT } from './fakeTmdb'
import {
  addPosterRound,
  closeSettings,
  closeOpenDevices,
  device,
  entrySettingsOf,
  followInvitation,
  joinRoom,
  openRoom,
  openSettings,
  phone,
  playersIn,
  playOnlyWesternsWithHelpFromTheStart,
  playOnlyWesternsWithoutHelp,
  startRoundAndWatchBand,
  scoreboardOf,
  switchHelpOff,
  watchOn,
  startEvening,
  showOnPhonesToo,
} from './lobby'

test.use({ baseURL: `http://localhost:${POSTER_APP_PORT}` })
test.afterEach(closeOpenDevices)

const TELEVISION = { viewport: { width: 1920, height: 1080 } }
const TMDB_NOTE =
  'Diese Anwendung verwendet die TMDB-API, wird aber von TMDB weder unterstützt noch zertifiziert.'
const POSTER = { name: 'Plakat 1 von 1' }

async function expectNoScrolling(screen: Page) {
  const overflow = await screen.evaluate(() => ({
    down: document.documentElement.scrollHeight - document.documentElement.clientHeight,
    across: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  }))
  expect(overflow).toEqual({ down: 0, across: 0 })
}

test('a poster appears on the phones and the screen, reveals itself and resolves unsolved', async ({
  browser,
}) => {
  test.slow()
  const anna = await phone(browser)
  const ben = await phone(browser)
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await watchOn(screen, anna)
  await addPosterRound(anna, { posterCount: 1, secondsUntilSharp: 10 })
  await switchHelpOff(anna, 0)

  await startRoundAndWatchBand(
    () => startEvening(anna),
    { number: 1, count: 1 },
    { Fernseher: screen },
  )

  await showOnPhonesToo(anna, ben)
  for (const page of [anna, ben, screen]) {
    await expect(page.getByRole('img', POSTER)).toBeVisible()
    await expect(page.getByText('Plakat 1 von 1', { exact: true })).toBeVisible()
    await expect(page.getByText(TMDB_NOTE)).toBeVisible()
  }
  const firstStage = await screen.getByRole('img', POSTER).getAttribute('src')
  await expect(screen.getByRole('img', POSTER)).toBeInViewport({ ratio: 1 })
  const slot = (await screen.getByRole('region', { name: 'Runde' }).boundingBox())!
  expect((await screen.getByRole('img', POSTER).boundingBox())!.height).toBeGreaterThan(
    0.8 * slot.height,
  )
  await expectNoScrolling(screen)

  for (const page of [anna, ben, screen]) {
    await expect(page.getByText(/^[1-4]\d Punkte$/)).toBeVisible()
    await expect(page.getByRole('img', POSTER)).not.toHaveAttribute('src', firstStage!)
  }

  const titles = FAKE_MOVIES.map((movie) => movie.title)
  for (const page of [anna, ben, screen]) {
    await expect(page.getByRole('heading', { name: new RegExp(titles.join('|')) })).toBeVisible({
      timeout: 25_000,
    })
  }
  await expectNoScrolling(screen)

  for (const page of [anna, ben]) {
    await expect(page.getByRole('heading', { name: 'Unentschieden' })).toBeVisible({
      timeout: 10_000,
    })
    await expect(scoreboardOf(page)).toHaveText(/Rot\s*0.*Blau\s*0/)
  }
})

test('a wrong title locks the player out, a right title of another player scores for every device', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await watchOn(screen, anna)
  await addPosterRound(anna, { posterCount: 1, secondsUntilSharp: 60 })
  await playOnlyWesternsWithoutHelp(anna, 0)
  await startEvening(anna)
  await showOnPhonesToo(anna)
  await expect(anna.getByRole('img', POSTER)).toBeVisible()

  await anna.getByRole('button', { name: 'Buzzer' }).click()

  for (const page of [anna, ben, screen]) {
    await expect(page.getByText('Anna antwortet')).toBeVisible()
  }
  await expect(ben.getByPlaceholder('Titel eingeben')).toBeHidden()
  await anna.getByPlaceholder('Titel eingeben').fill('Titanic')
  await anna.getByRole('button', { name: 'Abschicken' }).click()

  for (const page of [anna, ben, screen]) {
    await expect(page.getByRole('listitem').filter({ hasText: 'Titanic' })).toHaveText(
      'Anna: „Titanic“ – falsch',
    )
    await expect(page.getByText('Gesperrt: Anna')).toBeVisible()
  }
  await expect(anna.getByRole('button', { name: 'Buzzer' })).toBeHidden()

  await ben.getByRole('button', { name: 'Buzzer' }).click()
  await ben.getByPlaceholder('Titel eingeben').fill('spiel mir das lied vom tod')
  await ben.getByRole('button', { name: 'Abschicken' }).click()

  for (const page of [anna, ben, screen]) {
    await expect(page.getByRole('heading', { name: FAKE_WESTERN.title })).toBeVisible()
    await expect(page.getByText(/^Ben lag richtig: \d+ Punkte für Blau$/)).toBeVisible()
    await expect(page.getByText(/^Rot 0 · Blau \d+$/)).toBeVisible()
  }
  const points = (await screen.getByText(/^Rot 0 · Blau \d+$/).textContent())!.split(' ').at(-1)

  for (const page of [anna, ben]) {
    await expect(page.getByRole('heading', { name: 'Blau gewinnt' })).toBeVisible({
      timeout: 10_000,
    })
    await expect(scoreboardOf(page)).toHaveText(new RegExp(`Rot\\s*0.*Blau\\s*${points}`))
  }
})

test('the answerer taps the right title of the help and the team gets five points', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await watchOn(screen, anna)
  await addPosterRound(anna, { posterCount: 1, secondsUntilSharp: 60 })
  await playOnlyWesternsWithHelpFromTheStart(anna, 0)
  await startEvening(anna)

  for (const page of [anna, ben, screen]) {
    const help = page.getByRole('list', { name: 'Hilfe' })
    await expect(help.getByRole('listitem')).toHaveCount(4)
    await expect(help).toContainText(FAKE_WESTERN.title)
    await expect(page.getByText('5 Punkte', { exact: true })).toBeVisible()
  }
  await expect(anna.getByRole('button', { name: FAKE_WESTERN.title })).toBeHidden()

  await anna.getByRole('button', { name: 'Buzzer' }).click()
  await expect(ben.getByRole('button', { name: FAKE_WESTERN.title })).toBeHidden()
  await anna.getByRole('button', { name: FAKE_WESTERN.title }).click()

  for (const page of [anna, ben, screen]) {
    await expect(page.getByText('Anna lag richtig: 5 Punkte für Rot')).toBeVisible()
  }
  for (const page of [anna, ben]) {
    await expect(page.getByRole('heading', { name: 'Rot gewinnt' })).toBeVisible({
      timeout: 10_000,
    })
    await expect(scoreboardOf(page)).toHaveText(/Rot\s*5.*Blau\s*0/)
  }
})

test.describe('without a TMDB key', () => {
  test.use({ baseURL: 'http://localhost:5173' })

  test('one of our own posters appears square by square, without naming TMDB', async ({
    browser,
  }) => {
    const anna = await phone(browser)
    const ben = await phone(browser)
    const screen = await (await device(browser, TELEVISION)).newPage()
    await openRoom(anna, 'Anna', 'Rot')
    await followInvitation(ben, anna)
    await joinRoom(ben, 'Ben', 'Blau')
    await watchOn(screen, anna)
    const menu = await openSettings(anna, 'Playlist')
    await menu.getByRole('button', { name: 'Filmplakate hinzufügen' }).click()
    const round = await entrySettingsOf(anna, 0)
    await expect(round.getByLabel('Aufdecken')).toHaveValue('TILES')
    await expect(round.getByLabel('Plakate', { exact: true })).toHaveCount(0)
    await closeSettings(anna)

    await startEvening(anna)

    const poster = { name: 'Plakat 1 von 5' }
    await showOnPhonesToo(anna, ben)
    for (const page of [anna, ben, screen]) {
      await expect(page.getByRole('img', poster)).toBeVisible()
      await expect(page.getByText(TMDB_NOTE)).toHaveCount(0)
    }
    await expectNoScrolling(screen)
    const firstSquare = await screen.getByRole('img', poster).getAttribute('src')
    await expect(screen.getByRole('img', poster)).not.toHaveAttribute('src', firstSquare!)
  })
})
