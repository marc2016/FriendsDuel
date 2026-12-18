import { expect, test, type Page } from '@playwright/test'
import { POSTER_APP_PORT } from './fakeTmdb'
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
  scoreboardOf,
  showSettingsSection,
  watchOn,
} from './lobby'

// Only the pair with a TMDB key also has the music quiz switched on, with a stand-in for Deezer.
test.use({ baseURL: `http://localhost:${POSTER_APP_PORT}` })
test.afterEach(closeOpenDevices)

const TELEVISION = { viewport: { width: 1920, height: 1080 } }
const SCREENSHOTS = process.env.MUSIC_QUIZ_SCREENSHOTS

async function addMusicQuiz(page: Page) {
  const menu = await openSettings(page, 'Playlist')
  const entries = menu.getByRole('listitem')
  const position = await entries.count()
  await menu.getByLabel('Rundentyp').selectOption({ label: 'Musikquiz' })
  await menu.getByRole('button', { name: 'Zur Playlist hinzufügen' }).click()
  await expect(entries).toHaveCount(position + 1)
  const round = (await showSettingsSection(page, 'Spiele')).getByRole('listitem').nth(position)
  await round.getByLabel('Zahl der Lieder').fill('1')
  await round.getByRole('button', { name: `Runde ${position + 1} übernehmen` }).click()
  await expect(
    (await showSettingsSection(page, 'Playlist')).getByRole('listitem').nth(position),
  ).toContainText('1 Lied · alle Pakete')
  await closeSettings(page)
}

async function screenshot(page: Page, name: string) {
  if (SCREENSHOTS) {
    await page.screenshot({ path: `${SCREENSHOTS}/${name}.png` })
  }
}

test('a snippet plays on every device, a wrong answer locks out and the admin may accept it', async ({
  browser,
}) => {
  test.setTimeout(180_000)
  const anna = await phone(browser, { deviceScaleFactor: SCREENSHOTS ? 2 : 1 })
  const ben = await phone(browser)
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await watchOn(screen, anna)
  await addMusicQuiz(anna)
  const snippetLoaded = screen.waitForResponse(
    (response) => response.url().includes('/music-snippets/') && response.ok(),
    { timeout: 30_000 },
  )

  await anna.getByRole('button', { name: 'Abend starten' }).click()

  expect((await (await snippetLoaded).body()).length).toBeGreaterThan(1000)
  for (const page of [anna, ben]) {
    await expect(page.getByText('Erkannt? Buzzern!')).toBeVisible({ timeout: 30_000 })
  }
  await expect(screen.getByText('Wer erkennt das Lied?')).toBeVisible()
  await expect(anna.getByText('Lied 1 von 1')).toBeVisible()
  await expect(anna.getByText(/^Stufe [1-4] · \d0 Punkte$/)).toBeVisible()
  await screenshot(anna, 'phone-music-quiz-playing')
  await screenshot(screen, 'tv-music-quiz-playing')

  await anna.getByRole('button', { name: 'Buzzer' }).click()
  for (const page of [anna, ben, screen]) {
    await expect(page.getByText('Anna antwortet …')).toBeVisible()
  }
  await anna.getByPlaceholder('Titel des Liedes').fill('Ganz bestimmt falsch')
  await anna.getByRole('button', { name: 'Abschicken' }).click()
  for (const page of [anna, ben, screen]) {
    await expect(
      page.getByRole('list', { name: 'Falsche Antworten' }).getByRole('listitem'),
    ).toHaveText('Anna: „Ganz bestimmt falsch“ – falsch')
  }
  await expect(anna.getByText('Gesperrt für dieses Lied: Anna')).toBeVisible()
  await expect(anna.getByRole('button', { name: 'Buzzer' })).toBeHidden()

  const reveal = { name: 'Auflösung' }
  for (const page of [anna, ben, screen]) {
    await expect(page.getByRole('region', reveal)).toBeVisible({ timeout: 90_000 })
    await expect(page.getByText('Niemand hat das Lied erkannt.')).toBeVisible()
  }
  const cover = screen.getByRole('img', { name: /^Cover von/ })
  await expect(cover).toBeVisible()
  expect(await cover.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(250)
  await expect(screen.getByRole('link', { name: 'Deezer' })).toBeVisible()
  await expect(ben.getByRole('button', { name: /anerkennen/ })).toBeHidden()
  await screenshot(screen, 'tv-music-quiz-reveal')

  await anna.getByRole('button', { name: /^„Ganz bestimmt falsch“ von Anna anerkennen/ }).click()
  for (const page of [anna, ben, screen]) {
    await expect(
      page.getByText(
        /^Annas Antwort „Ganz bestimmt falsch“ wurde anerkannt: \d0 Punkte für Team Rot$/,
      ),
    ).toBeVisible()
  }
  await screenshot(anna, 'phone-music-quiz-reveal')

  for (const page of [anna, ben]) {
    await expect(page.getByRole('heading', { name: 'Rot gewinnt' })).toBeVisible({
      timeout: 20_000,
    })
    await expect(scoreboardOf(page)).toHaveText(/Rot\s*[1-4]0.*Blau\s*0/)
  }
})
