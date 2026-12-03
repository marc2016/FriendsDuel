import { expect, test, type Page } from '@playwright/test'
import { FAKE_MOVIES, POSTER_APP_PORT } from './fakeTmdb'
import {
  addPosterRound,
  closeOpenDevices,
  device,
  followInvitation,
  joinRoom,
  openRoom,
  phone,
  playersIn,
  roundStartBandOf,
  scoreboardOf,
  watchOn,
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
  const anna = await phone(browser)
  const ben = await phone(browser)
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await watchOn(screen, anna)
  await addPosterRound(anna, { posterCount: 1, secondsUntilSharp: 10 })

  await anna.getByRole('button', { name: 'Abend starten' }).click()

  for (const page of [anna, ben, screen]) {
    await expect(page.getByRole('img', POSTER)).toBeVisible()
    await expect(page.getByText('Plakat 1 von 1', { exact: true })).toBeVisible()
    await expect(page.getByText(TMDB_NOTE)).toBeVisible()
  }
  const firstStage = await screen.getByRole('img', POSTER).getAttribute('src')
  await expect(screen.getByRole('img', POSTER)).toBeInViewport({ ratio: 1 })
  await expect(roundStartBandOf(screen)).toBeHidden()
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
