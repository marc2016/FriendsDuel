import { expect, test, type Page } from '@playwright/test'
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
  'Ländersache',
  'Wo liegt das?',
  'Filmplakate',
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

for (const game of GAMES) {
  test(`nobody has to scroll on a phone during ${game}`, async ({ browser }) => {
    test.slow()
    const anna = await phone(browser)
    const ben = await phone(browser)
    const carla = await phone(browser)
    const dennis = await phone(browser)
    const devices = { anna, ben, carla, dennis }
    for (const page of Object.values(devices)) await watchForScrolling(page)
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

    const end = Date.now() + PLAYING_MS
    while (Date.now() < end) {
      await Promise.all(Object.values(devices).map(playALittle))
      await anna.waitForTimeout(500)
    }

    for (const [name, page] of Object.entries(devices)) {
      const seen = await page.evaluate(() => window.scrollingSeen)
      expect(seen, `auf dem Handy von ${name}`).toEqual({ checked: true, tooLong: [] })
    }
  })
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
    setInterval(() => {
      const game = document.querySelector<HTMLElement>('.own-game')
      if (!game) return
      window.scrollingSeen.checked = true
      const over = document.documentElement.scrollHeight - window.innerHeight
      inARow = over > 0 ? inARow + 1 : 0
      if (inARow === 5) {
        window.scrollingSeen.tooLong.push(`${over} px: ${game.innerText.slice(0, 200)}`)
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
