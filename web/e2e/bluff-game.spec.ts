import { readFileSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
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
  showOnPhonesToo,
} from './lobby'

test.afterEach(closeOpenDevices)

const TELEVISION = { viewport: { width: 1920, height: 1080 } }

type Question = { question: string; answer: string }
type Pack = { questions: Question[] }

const MORE_CONTENT = new URL(
  '../../server/src/main/resources/db/migration/V74__more_bluff_content.sql',
  import.meta.url,
)
const moreQuestions = [...readFileSync(MORE_CONTENT, 'utf8').matchAll(/\$q\$ (.*?) \$q\$/g)].map(
  ([, content]) => JSON.parse(content) as Question,
)

// The questions are drawn at random; the test looks up the right answer in the reviewed packs and
// in the migration that added more questions.
const ANSWERS = new Map([
  ...['sprache', 'natur', 'geschichte', 'alltag'].flatMap((pack) =>
    (
      JSON.parse(
        readFileSync(
          new URL(
            `../../openspec/changes/add-bluff-game/inhaltspakete/${pack}.json`,
            import.meta.url,
          ),
          'utf8',
        ),
      ) as Pack
    ).questions.map(({ question, answer }) => [question, answer] as const),
  ),
  ...moreQuestions.map(({ question, answer }) => [question, answer] as const),
])

async function addBluffQuiz(page: Page) {
  const menu = await openSettings(page, 'Playlist')
  const entries = menu.getByRole('listitem')
  const entriesBefore = await entries.count()
  await menu.getByRole('button', { name: 'Bluff-Quiz hinzufügen' }).click()
  await expect(entries).toHaveCount(entriesBefore + 1)
  await closeSettings(page)
}

async function bluff(page: Page, text: string) {
  await page.getByPlaceholder('Deine erfundene Antwort').fill(text)
  await page.getByRole('button', { name: 'Abschicken' }).click()
}

function answers(page: Page | Locator) {
  return page.getByRole('list', { name: 'Antworten' }).getByRole('listitem')
}

async function threePlayers(browser: Parameters<typeof phone>[0]) {
  const anna = await phone(browser)
  const ben = await phone(browser)
  const carla = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await followInvitation(carla, anna)
  await joinRoom(carla, 'Carla', 'Rot')
  await expect(playersIn(anna, 'Rot')).toHaveText(['Anna', 'Carla'])
  return { anna, ben, carla }
}

async function expectRoundViewWithoutScrolling(screen: Page) {
  const overflow = await screen.evaluate(() => ({
    down: document.documentElement.scrollHeight - document.documentElement.clientHeight,
    across: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  }))
  expect(overflow).toEqual({ down: 0, across: 0 })
  await expect(screen.getByTestId('round-view')).toBeInViewport({ ratio: 1 })
}

test('three phones and a main screen bluff, vote and see the reveal in three steps with the points', async ({
  browser,
}) => {
  test.setTimeout(60_000)
  const { anna, ben, carla } = await threePlayers(browser)
  const screen = await (await device(browser, TELEVISION)).newPage()
  await watchOn(screen, anna)
  await addBluffQuiz(anna)
  await expect(playlistOf(ben).getByRole('listitem')).toHaveText([
    /Bluff-Quiz.*5 Fragen · alle Pakete · 60 s \/ 30 s · 10 \+ 5 Punkte/,
  ])

  await startEvening(anna)

  const question = anna.getByRole('heading', { level: 2 }).first()
  await expect(anna.getByText(/^Frage 1 von 5/)).toBeVisible()
  await showOnPhonesToo(anna)
  const truth = ANSWERS.get((await question.textContent()) ?? '')
  expect(truth).toBeDefined()
  const roundView = screen.getByTestId('round-view')
  await expect(roundView.getByRole('heading', { level: 2 })).toHaveText(
    (await question.textContent()) ?? '',
  )

  await bluff(anna, truth!)
  await expect(
    anna.getByText('Das ist die richtige Antwort! Denk dir eine andere aus.'),
  ).toBeVisible()
  await expect(ben.getByText(truth!, { exact: true })).toHaveCount(0)
  await bluff(anna, 'Zauberbesen')
  await expect(anna.getByText(/^Dein Bluff: Zauberbesen/)).toBeVisible()
  await bluff(ben, 'Mondkalb')
  await expect(roundView.getByRole('list', { name: 'Spieler' }).getByRole('listitem')).toHaveText([
    /^Anna✓ hat geblufft$/i,
    /^Carla$/i,
    /^Ben✓ hat geblufft$/i,
  ])
  await expect(screen.getByText('Zauberbesen')).toHaveCount(0)
  await expectRoundViewWithoutScrolling(screen)

  await bluff(carla, 'Wackeldackel')

  for (const page of [anna, ben, carla]) {
    await expect(page.getByText('Welche Antwort ist wahr?')).toBeVisible()
    await expect(answers(page)).toHaveCount(5)
  }
  await expect(answers(roundView)).toHaveCount(5)
  await expect(anna.getByPlaceholder('Deine erfundene Antwort')).toHaveCount(0)
  await expect(answers(anna).filter({ hasText: 'Zauberbesen' })).toContainText('Deine Antwort')
  await expect(answers(anna).filter({ hasText: 'Zauberbesen' }).getByRole('button')).toHaveCount(0)
  await expectRoundViewWithoutScrolling(screen)

  await answers(anna).filter({ hasText: truth! }).getByRole('button').click()
  await answers(ben).filter({ hasText: 'Zauberbesen' }).getByRole('button').click()
  await answers(carla).filter({ hasText: truth! }).getByRole('button').click()

  await expect(roundView.getByText(/Wer hat was gewählt\?/)).toBeVisible()
  await expect(answers(roundView).filter({ hasText: 'Zauberbesen' })).toContainText('Ben')
  await expect(roundView.getByText(/Wer hat was erfunden\?/)).toBeVisible({ timeout: 8000 })
  await expect(answers(roundView).filter({ hasText: 'Zauberbesen' })).toContainText('Erfunden von')
  await expect(roundView.getByText(/Die Wahrheit!/)).toBeVisible({ timeout: 8000 })
  await expect(answers(roundView).filter({ hasText: truth! })).toContainText('Wahr!')
  await expect(roundView.getByText(/^Quelle:/)).toBeVisible()
  await expectRoundViewWithoutScrolling(screen)
  await expect(screen.getByRole('textbox')).toHaveCount(0)
  // Anna hit the truth, so only Carla earns it; Ben fell for Anna.
  for (const page of [anna, ben, carla]) {
    await expect(page.getByText('Punkte dieser Runde: Rot 15 · Blau 0')).toBeVisible()
    await expect(page.getByText(/Beim Bluffen die Lösung getroffen: Anna/)).toBeVisible()
  }
})
