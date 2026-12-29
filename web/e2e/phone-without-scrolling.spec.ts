import {
  expect,
  test,
  type Browser,
  type Locator,
  type Page,
  type WebSocketRoute,
} from '@playwright/test'
import type { TabooView } from '../src/generated/messages'
import {
  closeOpenDevices,
  closeSettings,
  followInvitation,
  joinRoom,
  openRoom,
  openSettings,
  phone,
  playersIn,
  settingsMenuOf,
  startEvening,
} from './lobby'

test.afterEach(closeOpenDevices)

// Every game the settings offer, apart from the test round, which no evening has.
const GAMES = [
  'Umfragebrett',
  'Mehrheit gewinnt',
  'Stadt, Land, Fluss',
  'Schätzduell',
  'Wer bin ich?',
  'Undercover',
  'Bildzoom',
  'Reaktionsrunde',
  'Blind-Stoppuhr',
  'Farbfolge',
  'Stapelturm',
  'Turmverteidigung',
  'Tabu',
  'Bluff-Quiz',
  'Zeichnen & Raten',
  'Tipp-Rennen',
  'Pixel-Schlangen',
  'Heiße Kartoffel',
  'Versteckspiel',
  'Alien-Alarm',
  'Gleiche Welle',
  'Konfetti-Bombe',
  'Pixel-Rennen',
  'Nacht im Museum',
  'Stille Post',
  'Zeitstrahl',
  'Sockenjagd',
  'Schneeballschlacht',
  'Insel-Duell',
  'Kartengolf',
  'Ländersache',
  'Wo liegt das?',
  'Filmplakate',
  'Quiztorte',
]
// The server of these tests has no songs for it.
const NOT_OFFERED_HERE = ['Musikquiz']

const PLAYING_MS = 14_000

test('every game of the settings is checked for scrolling on a phone', async ({ browser }) => {
  const anna = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await openSettings(anna, 'Playlist')
  const offered = settingsMenuOf(anna).getByRole('button', { name: / hinzufügen$/ })
  await expect(offered.first()).toBeVisible()

  const names = await offered.evaluateAll((buttons) =>
    buttons.map((button) =>
      (button.getAttribute('aria-label') ?? button.textContent!).trim().replace(/ hinzufügen$/, ''),
    ),
  )

  const known = [...GAMES, ...NOT_OFFERED_HERE, 'Testrunde']
  expect(names.filter((name) => !known.includes(name))).toEqual([])
})

// The upright phone of all these tests, and a small one held sideways in a browser with its bars.
const HELD = { '': undefined, ' held sideways': { width: 640, height: 300 } }

for (const [held, viewport] of Object.entries(HELD))
  for (const game of GAMES) {
    test(`nobody has to scroll on a phone${held} during ${game}`, async ({ browser }) => {
      test.slow()
      const devices = await fourPhonesPlaying(browser, game, undefined, viewport)
      const { anna } = devices

      const end = Date.now() + PLAYING_MS
      while (Date.now() < end) {
        await Promise.all(Object.values(devices).map(playALittle))
        await anna.waitForTimeout(500)
      }

      await expectNoScrollingOn(devices)
      for (const [name, page] of Object.entries(devices)) {
        expect(await selectedByPulling(page), `markiert auf dem Handy von ${name}`).toBe('')
      }
    })
  }

// The cards are drawn at random, so the longest ones are put in here (issue 395).
const LONG_CARD = {
  term: 'Den Wald vor lauter Bäumen nicht sehen',
  forbidden: ['Selbstbeherrschung', 'Baum', 'Sehenswürdigkeiten', 'Übersicht', 'Redewendung'],
}
const NOTICE = 'Das ist gerade nicht erlaubt.'
const LONG_HINT =
  'Das sagt man, wenn jemand vor lauter Kleinigkeiten das Wichtigste gar nicht mehr sieht'

for (const [held, viewport] of Object.entries(HELD))
  for (const explaining of ['SPOKEN', 'TYPED'] as const) {
    test(`nobody has to scroll on a phone${held} during Tabu with long cards and a notice, ${explaining}`, async ({
      browser,
    }) => {
      test.slow()
      const sockets: WebSocketRoute[] = []
      const devices = await fourPhonesPlaying(
        browser,
        'Tabu',
        (page) =>
          page.routeWebSocket(/\/ws$/, (toPage) => {
            sockets.push(toPage)
            toPage
              .connectToServer()
              .onMessage((message) => toPage.send(withLongCards(String(message), explaining)))
          }),
        viewport,
      )
      await Promise.any(
        Object.values(devices).map((page) =>
          page.getByRole('button', { name: 'Los', exact: true }).click({ timeout: 20_000 }),
        ),
      )
      // The explainer and both guardians see the card. The buzzers come only after the band at the
      // start of the round, and need room of their own.
      const phones = Object.values(devices)
      await expectOn(3, phones, (page) => page.getByRole('region', { name: 'Karte' }))
      await expectOn(2, phones, (page) => page.getByRole('button', { name: 'BUZZER' }))

      // Any change of the room takes a notice away again, so it is sent until it stands. The explainer
      // sees one only after pressing a button of the running card.
      await expect(async () => {
        for (const socket of sockets) {
          socket.send(JSON.stringify({ type: 'rejected', message: NOTICE }))
        }
        await expectOn(3, phones, (page) => page.getByText(NOTICE), 1_000)
      }).toPass()

      for (const [name, page] of Object.entries(devices)) {
        const over = await page.evaluate(
          () => document.documentElement.scrollHeight - window.innerHeight,
        )
        expect(over, `Pixel zu viel auf dem Handy von ${name}`).toBeLessThanOrEqual(0)
      }
    })
  }

/** Waits until so many of the phones show it, whoever has which role. */
async function expectOn(
  count: number,
  phones: Page[],
  what: (page: Page) => Locator,
  timeout = 10_000,
) {
  await expect
    .poll(
      async () => {
        const shown = await Promise.all(phones.map((page) => what(page).isVisible()))
        return shown.filter(Boolean).length
      },
      { timeout },
    )
    .toBe(count)
}

function withLongCards(message: string, explaining: 'SPOKEN' | 'TYPED') {
  const changed = JSON.parse(message) as {
    match?: { round?: { content?: Partial<TabooView> } | null } | null
  }
  const content = changed.match?.round?.content
  if (content?.phase !== 'EXPLAINING') return message
  if (content.card) content.card = LONG_CARD
  const done = { term: LONG_CARD.term, outcome: 'VIOLATION', by: 'Benedikt' } as const
  content.doneCards = [done, done, done, done]
  if (explaining === 'TYPED') {
    const line = { player: 'Benedikt', text: LONG_HINT, hint: true }
    content.explaining = explaining
    content.lines = [line, { ...line, hint: false }, line, { ...line, hint: false }]
  }
  return JSON.stringify(changed)
}

async function fourPhonesPlaying(
  browser: Browser,
  game: string,
  prepare: (page: Page) => Promise<unknown> = async () => {},
  viewport?: { width: number; height: number },
) {
  const options = viewport && { viewport }
  const anna = await phone(browser, options)
  const ben = await phone(browser, options)
  const carla = await phone(browser, options)
  const dennis = await phone(browser, options)
  const devices = { anna, ben, carla, dennis }
  for (const page of Object.values(devices)) {
    await watchForScrolling(page)
    await prepare(page)
  }
  await openRoom(anna, 'Anna', 'Rot')
  for (const [page, name, team] of [
    [ben, 'Benedikt', 'Blau'],
    [carla, 'Carla', 'Rot'],
    [dennis, 'Dennis', 'Blau'],
  ] as const) {
    await followInvitation(page, anna)
    await joinRoom(page, name, team)
  }
  await expect(playersIn(anna, 'Blau')).toHaveCount(2)
  const settings = await openSettings(anna, 'Playlist')
  await settings.getByRole('button', { name: `${game} hinzufügen`, exact: true }).click()
  await expect(settings.getByRole('listitem')).toHaveCount(1)
  await closeSettings(anna)
  await startEvening(anna)
  await expect(anna.locator('.own-game')).toBeVisible()
  return devices
}

async function expectNoScrollingOn(devices: Record<string, Page>) {
  for (const [name, page] of Object.entries(devices)) {
    const seen = await page.evaluate(() => window.scrollingSeen)
    expect(seen, `auf dem Handy von ${name}`).toEqual({ checked: true, tooLong: [] })
  }
}

/**
 * Pulls over the whole page, from the top left to the bottom right, and returns what got selected.
 * After a short game the evening may be over; its last page is there to be read and copied.
 */
async function selectedByPulling(page: Page) {
  const { width, height } = page.viewportSize()!
  await page.mouse.move(2, 2)
  await page.mouse.down()
  await page.mouse.move(width / 2, height / 2, { steps: 5 })
  await page.mouse.move(width - 2, height - 2, { steps: 5 })
  const selected = await page.evaluate(() =>
    document.querySelector('.own-game') ? window.getSelection()!.toString().trim() : '',
  )
  await page.mouse.up()
  return selected
}

declare global {
  interface Window {
    scrollingSeen: { checked: boolean; tooLong: string[] }
  }
}

/** Notes every state of the game that stays longer than the screen for half a second. */
async function watchForScrolling(page: Page) {
  await page.addInitScript(() => {
    window.scrollingSeen = { checked: false, tooLong: [] }
    let inARow = 0
    let cutInARow = 0
    setInterval(() => {
      const game = document.querySelector<HTMLElement>('.own-game')
      if (!game) return
      window.scrollingSeen.checked = true
      const over = document.documentElement.scrollHeight - window.innerHeight
      inARow = over > 0 ? inARow + 1 : 0
      if (inARow === 5) {
        window.scrollingSeen.tooLong.push(`${over} px: ${game.innerText.slice(0, 200)}`)
      }
      // What sticks out at the side is cut off instead of making the page wider.
      const cut = [...game.querySelectorAll('button')].find((button) => {
        const { left, right, width } = button.getBoundingClientRect()
        return width > 0 && (left < -1 || right > window.innerWidth + 1)
      })
      cutInARow = cut ? cutInARow + 1 : 0
      if (cutInARow === 5) {
        window.scrollingSeen.tooLong.push(`Abgeschnitten: ${cut!.textContent}`)
      }
    }, 100)
  })
}

/** Answers and presses whatever the game offers, so that it goes through its phases. */
async function playALittle(page: Page) {
  await page.evaluate(() => {
    const game = document.querySelector('.own-game')
    if (!game) return
    for (const field of game.querySelectorAll<HTMLInputElement>('input:enabled')) {
      if (field.type === 'range' || field.value !== '') continue
      const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
      setValue.call(field, field.inputMode === 'numeric' ? '42' : 'Regenschirm')
      field.dispatchEvent(new Event('input', { bubbles: true }))
    }
    const wanted = /^(Abschicken|Los|Ja|Fertig|Stopp|STOPP|Buzzer|BUZZER|Gilt|Laut gefragt)$/
    setTimeout(() => {
      for (const button of game.querySelectorAll<HTMLButtonElement>('button:enabled')) {
        if (wanted.test(button.textContent!.trim())) button.click()
      }
    }, 50)
  })
}
