import { expect, test, type Browser, type Page } from '@playwright/test'
import {
  closeOpenDevices,
  closeSettings,
  device,
  followInvitation,
  joinRoom,
  openRoom,
  openSettings,
  playersIn,
  scoreboardOf,
  startEvening,
  watchOn,
} from './lobby'
import { settled } from './helpers'

test.afterEach(closeOpenDevices)

const PHONE = { viewport: { width: 390, height: 844 } }
const PC = { viewport: { width: 1440, height: 900 } }
const TELEVISION = { viewport: { width: 1920, height: 1080 } }
// Set to a folder to keep pictures of the round there, for the pull request and the README.
const SHOTS = process.env.WHISPER_SHOTS

async function shoot(page: Page, name: string) {
  if (SHOTS) {
    await page.screenshot({ path: `${SHOTS}/${name}.png` })
  }
}

type Line = [number, number][]

const HOUSE: Line[] = [
  [
    [0.3, 0.8],
    [0.3, 0.45],
    [0.7, 0.45],
    [0.7, 0.8],
    [0.3, 0.8],
  ],
  [
    [0.25, 0.47],
    [0.5, 0.2],
    [0.75, 0.47],
  ],
  [
    [0.45, 0.8],
    [0.45, 0.62],
    [0.55, 0.62],
    [0.55, 0.8],
  ],
]

const FISH: Line[] = [
  [
    [0.75, 0.5],
    [0.55, 0.3],
    [0.35, 0.35],
    [0.25, 0.5],
    [0.35, 0.65],
    [0.55, 0.7],
    [0.75, 0.5],
    [0.9, 0.3],
    [0.9, 0.7],
    [0.75, 0.5],
  ],
  [
    [0.35, 0.45],
    [0.37, 0.47],
  ],
]

// Both have 80 characters, the most a description may have.
const LONG_DESCRIPTIONS = [
  'Ein sehr müder Pinguin im Bademantel bestellt mitten in der Nacht drei Pizzen!!!',
  'Donaudampfschifffahrtsgesellschaftskapitänsmützenabzeichenputztuchverkäufer lügt',
]

async function draw(page: Page, lines: Line[]) {
  const pad = page.getByRole('img', { name: 'Deine Zeichenfläche' })
  const box = (await pad.boundingBox())!
  const at = ([x, y]: [number, number]) => [box.x + box.width * x, box.y + box.height * y] as const
  for (const line of lines) {
    await page.mouse.move(...at(line[0]))
    await page.mouse.down()
    for (const point of line.slice(1)) {
      await page.mouse.move(...at(point), { steps: 6 })
    }
    await page.mouse.up()
  }
}

type Seat = { name: string; team: 'Rot' | 'Blau'; page: Page }

async function seated(browser: Browser, screens: Record<string, typeof PC>) {
  const seats: Seat[] = []
  for (const [name, options] of Object.entries(screens)) {
    const page = await (await device(browser, options)).newPage()
    const team = seats.length % 2 === 0 ? 'Rot' : 'Blau'
    if (seats.length === 0) {
      await openRoom(page, name, team)
    } else {
      await followInvitation(page, seats[0].page)
      await joinRoom(page, name, team)
      await expect(playersIn(page, team).filter({ hasText: name })).toBeVisible()
    }
    seats.push({ name, team, page })
  }
  const admin = seats[0].page
  const menu = await openSettings(admin, 'Playlist')
  await menu.getByRole('button', { name: 'Stille Post hinzufügen' }).click()
  await expect(menu.getByRole('listitem')).toHaveCount(1)
  await closeSettings(admin)
  return seats
}

async function chooseFirstSentence(page: Page) {
  const question = page.getByRole('heading', { name: 'Mit welchem Satz fängst du an?' })
  await question.locator('xpath=following-sibling::button').first().click()
}

async function expectNoScrolling(page: Page) {
  const over = () => page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight)
  await expect.poll(over).toBeLessThanOrEqual(0)
}

async function chooseSentences(seats: Seat[]) {
  for (const { page } of seats) {
    await expect(page.getByText('Mit welchem Satz fängst du an?')).toBeVisible()
  }
  await shoot(seats[0].page, 'phone-choose')
  await shoot(seats[1].page, 'pc-choose')
  for (const { page } of seats) {
    await chooseFirstSentence(page)
  }
}

async function passOn(seats: Seat[], pass: number, screen: Page) {
  await expect(screen.getByText(`Durchgang ${pass} von`, { exact: false }).first()).toBeVisible()
  const drawing = pass % 2 === 1
  for (const [index, { page }] of seats.entries()) {
    if (drawing) {
      await expect(page.getByText('Keine Buchstaben, keine Zahlen!')).toBeVisible()
      await draw(page, (index + pass) % 3 === 0 ? FISH : HOUSE)
    } else {
      await page
        .getByRole('textbox', { name: 'Beschreibung' })
        .fill(LONG_DESCRIPTIONS[index % LONG_DESCRIPTIONS.length])
    }
    if (index === 1) {
      await shoot(seats[0].page, drawing ? 'phone-wait' : 'phone-wait-describing')
      await shoot(page, drawing ? 'pc-draw' : 'pc-describe')
      await shoot(screen, drawing ? 'tv-draw' : 'tv-describe')
    }
    if (index === 0) {
      await shoot(page, drawing ? 'phone-draw' : 'phone-describe')
    }
    await page.getByRole('button', { name: 'Fertig' }).click()
  }
}

function stepsOn(page: Page) {
  return page.getByRole('list', { name: /^Kette von / }).getByRole('listitem')
}

/** Every text, drawing and button lies inside its card; on a large screen every card is in view. */
async function expectNothingCutOff(page: Page, cardsInView: boolean) {
  // A card that pops grows over its place for a moment.
  await settled(page)
  const cutOff = await stepsOn(page).evaluateAll((cards, inView) => {
    const inside = (
      inner: DOMRect,
      outer: { [side in 'left' | 'right' | 'top' | 'bottom']: number },
    ) =>
      inner.left >= outer.left - 1 &&
      inner.right <= outer.right + 1 &&
      inner.top >= outer.top - 1 &&
      inner.bottom <= outer.bottom + 1
    const window = document.querySelector('[data-testid="round-view"]') ?? document.documentElement
    return cards.flatMap((card) => {
      const frame = card.getBoundingClientRect()
      const parts = [...card.querySelectorAll('p, canvas, button')]
        .filter((part) => !inside(part.getBoundingClientRect(), frame))
        .map((part) => `${part.tagName}: ${part.textContent}`)
      return inView && !inside(frame, window.getBoundingClientRect())
        ? [...parts, `card: ${card.textContent}`]
        : parts
    })
  }, cardsInView)
  expect(cutOff).toEqual([])
}

async function voteForTheFirstOffered({ page }: Seat) {
  await page
    .getByRole('button', { name: /^Schritt \d von .* wählen$/ })
    .first()
    .click()
}

test('two phones, two PCs and a television pass sentences on, see every chain, vote and get the points', async ({
  browser,
}) => {
  test.setTimeout(240_000)
  const seats = await seated(browser, { Anna: PHONE, Ben: PC, Carla: PHONE, Dennis: PC })
  const [anna, ben] = seats
  const screen = await (await device(browser, TELEVISION)).newPage()
  await watchOn(screen, anna.page)
  await startEvening(anna.page)
  await chooseSentences(seats)
  for (const pass of [1, 2, 3]) {
    await passOn(seats, pass, screen)
  }

  const roundView = screen.getByTestId('round-view')
  for (let chain = 1; chain <= 4; chain++) {
    await expect(roundView.getByText(`Kette ${chain} von 4`)).toBeVisible({ timeout: 15_000 })
    for (const page of [screen, ...seats.map((seat) => seat.page)]) {
      await expect(stepsOn(page)).toHaveCount(4, { timeout: 20_000 })
    }
    if (chain === 1) {
      await shoot(anna.page, 'phone-showing')
      await shoot(ben.page, 'pc-showing')
      await shoot(screen, 'tv-showing-four')
    }
    await expect(
      roundView.getByRole('heading', { name: 'Welcher Schritt ist am lustigsten?' }),
    ).toBeVisible({ timeout: 10_000 })
    await expect(screen.getByRole('button', { name: /wählen$/ })).toHaveCount(0)
    if (chain === 1) {
      await shoot(anna.page, 'phone-voting')
      await shoot(ben.page, 'pc-voting')
      await expectNothingCutOff(anna.page, false)
      await expectNothingCutOff(ben.page, true)
      await expectNothingCutOff(screen, true)
    }
    for (const [index, seat] of seats.entries()) {
      await voteForTheFirstOffered(seat)
      if (chain === 1 && index === 1) {
        await expect(roundView.getByText('2 von 4 sind fertig')).toBeVisible()
        await expect(screen.getByText(/Stimme/)).toHaveCount(0)
        await shoot(anna.page, 'phone-voted')
        await shoot(ben.page, 'pc-voted')
        await shoot(screen, 'tv-voting')
      }
    }
    for (const page of [screen, ...seats.map((seat) => seat.page)]) {
      await expect(page.getByRole('heading', { name: 'Das war am lustigsten!' })).toBeVisible()
      await expect(stepsOn(page).nth(1)).toContainText('3 Stimmen')
      await expect(stepsOn(page).nth(2)).toContainText('1 Stimme')
    }
    if (chain === 1) {
      await shoot(anna.page, 'phone-result')
      await shoot(ben.page, 'pc-result')
      await shoot(screen, 'tv-result')
      await expectNothingCutOff(screen, true)
    }
  }

  // In every chain two votes of the other team go to the second step and one to the third.
  await expect(scoreboardOf(anna.page)).toContainText(/6.*6/s, { timeout: 15_000 })
})

test('with six players five steps with long descriptions stand on the television and a PC at once', async ({
  browser,
}) => {
  test.setTimeout(180_000)
  const seats = await seated(browser, {
    Anna: PHONE,
    'Maximilian-Alexander': PC,
    Carla: PHONE,
    Dennis: PHONE,
    Eva: PHONE,
    Finn: PHONE,
  })
  const screen = await (await device(browser, TELEVISION)).newPage()
  await watchOn(screen, seats[0].page)
  await startEvening(seats[0].page)
  for (const { page } of seats) {
    await chooseFirstSentence(page)
  }
  for (const pass of [1, 2, 3, 4]) {
    await passOn(seats, pass, screen)
  }

  for (const page of [screen, seats[0].page, seats[1].page]) {
    await expect(stepsOn(page)).toHaveCount(5, { timeout: 30_000 })
  }
  await expect(
    screen.getByRole('heading', { name: 'Welcher Schritt ist am lustigsten?' }),
  ).toBeVisible({ timeout: 10_000 })
  await shoot(screen, 'tv-five-steps')
  await shoot(seats[1].page, 'pc-five-steps')
  await shoot(seats[0].page, 'phone-five-steps')
  await expectNothingCutOff(screen, true)
  await expectNothingCutOff(seats[1].page, true)
  await expectNothingCutOff(seats[0].page, false)
  // Also on a small phone, and with the buttons of the vote (issue 287).
  await expect(seats[0].page.getByRole('button', { name: /wählen$/ })).not.toHaveCount(0)
  await seats[0].page.setViewportSize({ width: 360, height: 640 })
  await expectNoScrolling(seats[0].page)
  await shoot(seats[0].page, 'small-phone-five-steps')
  await expectNothingCutOff(seats[0].page, false)
})
