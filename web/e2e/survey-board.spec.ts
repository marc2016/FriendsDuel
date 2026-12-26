import { expect, test, type Page } from '@playwright/test'
import {
  addSurveyBoard,
  closeOpenDevices,
  device,
  followInvitation,
  joinRoom,
  openRoom,
  phone,
  playersIn,
  playlistOf,
  scoreboardOf,
  showOnPhonesToo,
  startEvening,
} from './lobby'

test.afterEach(closeOpenDevices)

const TELEVISION = { viewport: { width: 1920, height: 1080 } }
const RESOLUTION = 15_000

function boardOn(page: Page) {
  return page.getByRole('list', { name: 'Brett' })
}

async function answer(page: Page, text: string) {
  await page.getByLabel('Antwort', { exact: true }).fill(text)
  await page.getByRole('button', { name: 'Abschicken' }).click()
}

test('an evening with one round of the survey board from the playlist to the result', async ({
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
  await followInvitation(screen, anna)
  await screen.getByRole('button', { name: 'Zuschauen' }).click()
  await expect(screen.getByRole('main', { name: 'Zuschaueransicht' })).toBeVisible()
  await addSurveyBoard(anna, { questions: 1, boardSize: 3, stealEnabled: false })
  await expect(playlistOf(ben).getByRole('listitem')).toHaveText([
    /Umfragebrett.*1 Frage · Ganzer Katalog/,
  ])

  await startEvening(anna)
  await showOnPhonesToo(anna, ben)

  for (const page of [anna, ben, screen]) {
    await expect(boardOn(page).getByRole('listitem')).toHaveCount(3)
  }
  await anna.getByRole('button', { name: 'Buzzer' }).click()
  await answer(anna, 'Zzzz Quatsch')
  for (const page of [anna, ben, screen]) {
    await expect(page.getByText('Anna: „Zzzz Quatsch“ – nicht auf dem Brett')).toBeVisible()
  }
  await expect(ben.getByRole('button', { name: 'Doch richtig' })).toBeHidden()
  await anna.getByRole('button', { name: 'Doch richtig' }).click()
  await anna
    .getByRole('group', { name: 'Doch richtig' })
    .getByRole('button', { name: 'Platz 1' })
    .click()
  for (const page of [anna, ben, screen]) {
    await expect(
      page.getByText(/^Anna: „Zzzz Quatsch“ – vom Raum-Admin anerkannt: Platz 1 /),
    ).toBeVisible()
    await expect(page.getByText(/^Topf: [1-9]/)).toBeVisible()
  }

  for (const strike of [1, 2, 3]) {
    await answer(anna, `Zzzz Strike ${strike}`)
    for (const page of [anna, screen]) {
      await expect(page.getByText(`Strikes: ${strike}`)).toBeVisible()
    }
  }
  await expect(boardOn(screen).getByRole('listitem').nth(2)).toHaveText(/\D+\d+/, {
    timeout: RESOLUTION,
  })

  for (const page of [anna, ben, screen]) {
    await expect(page.getByRole('heading', { name: 'Rot gewinnt' })).toBeVisible({
      timeout: RESOLUTION,
    })
    await expect(scoreboardOf(page)).toHaveText(/Rot\s*[1-9]\d*.*Blau\s*0/)
  }
})

function questionOn(page: Page) {
  return page.getByRole('heading', { level: 2, name: /^Nenne / })
}

test('the phone shows the board in two columns and the buzzer large at the bottom, below the team, within a 390 × 844 phone', async ({
  browser,
}) => {
  const viewport = { width: 390, height: 844 }
  const anna = await phone(browser, { viewport })
  const ben = await phone(browser, { viewport })
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await addSurveyBoard(anna, { questions: 1, boardSize: 6, stealEnabled: false })
  await startEvening(anna)

  // The board holds at most six answers; a few questions of the catalog have only five.
  const slots = boardOn(anna).getByRole('listitem')
  await expect(slots.nth(4)).toBeVisible()
  const count = await slots.count()
  expect(count).toBeGreaterThanOrEqual(5)
  expect(count).toBeLessThanOrEqual(6)
  const first = (await slots.nth(0).boundingBox())!
  const topOfSecondColumn = (await slots.nth(Math.ceil(count / 2)).boundingBox())!
  expect(topOfSecondColumn.y).toBeCloseTo(first.y, 0)
  expect(topOfSecondColumn.x).toBeGreaterThan(first.x + first.width / 2)

  // Chance picks the question, but even the longest one of the catalog has to fit.
  await questionOn(anna).evaluate((question) => {
    question.textContent =
      'Nenne etwas, das man zu seinem Geburtstag für die Kollegen ins Büro mitbringt.'
  })
  const buzzer = anna.getByRole('button', { name: 'Buzzer' })
  await expect(buzzer).toBeInViewport({ ratio: 1 })
  const buzzerBox = (await buzzer.boundingBox())!
  expect(buzzerBox.width).toBeGreaterThanOrEqual(200)
  expect(buzzerBox.y).toBeGreaterThan(topOfSecondColumn.y)
  const team = (await anna.getByText('Anna', { exact: true }).last().boundingBox())!
  expect(team.y + team.height).toBeLessThan(buzzerBox.y)
})
