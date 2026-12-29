import {
  expect,
  type Browser,
  type BrowserContext,
  type BrowserContextOptions,
  type Page,
} from '@playwright/test'

const openDevices: BrowserContext[] = []

export async function device(browser: Browser, options?: BrowserContextOptions) {
  const context = await browser.newContext(options)
  openDevices.push(context)
  return context
}

export async function phone(browser: Browser, options?: BrowserContextOptions) {
  return (await device(browser, options)).newPage()
}

export async function closeOpenDevices() {
  for (const openDevice of openDevices.splice(0)) {
    await openDevice.close()
  }
}

export async function openRoom(page: Page, nickname: string, team: 'Rot' | 'Blau') {
  await page.goto('/')
  await page.getByLabel('Spitzname').fill(nickname)
  await page.getByRole('radio', { name: team }).check()
  await page.getByRole('button', { name: 'Raum eröffnen' }).click()
}

export async function followInvitation(page: Page, memberOfRoom: Page) {
  await page.goto((await invitationLink(memberOfRoom).textContent())!)
  await expect(page.getByRole('heading', { name: /^Raum / })).toBeVisible()
}

export async function joinRoom(page: Page, nickname: string, team: 'Rot' | 'Blau') {
  await page.getByLabel('Spitzname').fill(nickname)
  await page.getByRole('radio', { name: team }).check()
  await page.getByRole('button', { name: 'Beitreten' }).click()
}

export async function rememberedSeat(page: Page) {
  let sessionKey: string | null = null
  await expect
    .poll(async () => {
      sessionKey = await page.evaluate(() => window.localStorage.getItem('friendsduel.sessionKey'))
      return sessionKey
    })
    .toBeTruthy()
  return sessionKey!
}

export function playersIn(page: Page, team: 'Rot' | 'Blau') {
  return page.getByRole('region', { name: `Team ${team}` }).getByTestId('nickname')
}

export function figureIn(page: Page, team: 'Rot' | 'Blau', nickname: string) {
  return page.getByRole('region', { name: `Team ${team}` }).getByRole('img', { name: nickname })
}

export function figureDialogOf(page: Page) {
  return page.getByRole('dialog', { name: 'Figur' })
}

export async function openFigureDialog(page: Page) {
  await page.getByRole('button', { name: 'Figur bearbeiten' }).click()
  await expect(figureDialogOf(page)).toBeVisible()
  return figureDialogOf(page)
}

export async function finishFigure(page: Page) {
  await figureDialogOf(page).getByRole('button', { name: 'Fertig' }).click()
  await expect(figureDialogOf(page)).toHaveCount(0)
}

export function playlistOf(page: Page) {
  return page.getByRole('region', { name: 'Playlist' })
}

export function roomCode(page: Page) {
  return page.locator('dt:text-is("Raum-Code") + dd')
}

export function invitationLink(page: Page) {
  return page.locator('dt:text-is("Einladungslink") + dd')
}

export async function chooseLook(page: Page, look: 'Pixel' | 'Trickfilm' | '3D-Show') {
  const menu = await openSettings(page, 'Raum')
  await menu.getByRole('radio', { name: look }).click()
  await expect(menu.getByRole('radio', { name: look })).toBeChecked()
  await closeSettings(page)
}

export const SETTINGS_SECTIONS = ['Raum', 'Spieler', 'Playlist', 'Spiele', 'Punkte'] as const
type SettingsSection = (typeof SETTINGS_SECTIONS)[number]

/**
 * Presses a button that a large screen shows at once and a phone keeps behind the small button in
 * the corner (issue 287).
 */
export async function pressInMenu(page: Page, name: string) {
  const button = page.getByRole('button', { name, exact: true })
  const menu = page.getByRole('button', { name: /^(Admin-)?Menü$/ })
  // When the room moves on to its next page, a menu opened just before goes away with the old one.
  await expect(async () => {
    if (!(await button.isVisible())) {
      await menu.click({ timeout: 5_000 })
    }
    await expect(button).toBeVisible({ timeout: 3_000 })
  }).toPass()
  await button.click()
}

export async function openSettings(page: Page, section: SettingsSection) {
  await pressInMenu(page, 'Einstellungen')
  await showSettingsSection(page, section)
  return settingsMenuOf(page)
}

export async function showSettingsSection(page: Page, section: SettingsSection) {
  const menu = settingsMenuOf(page)
  await menu.getByRole('tab', { name: section, exact: true }).click()
  return menu.getByRole('tabpanel', { name: section, exact: true })
}

/**
 * Opens the settings of one round from its entry in the playlist and returns them, in the section
 * Spiele of the open settings menu. Every change there is saved by itself.
 */
export async function entrySettingsOf(page: Page, position: number) {
  const round = (await showSettingsSection(page, 'Playlist')).getByRole('listitem').nth(position)
  await round.getByRole('button', { name: `Runde ${position + 1} einstellen` }).click()
  return settingsMenuOf(page)
    .getByRole('tabpanel', { name: 'Spiele', exact: true })
    .getByRole('region', { name: `Runde ${position + 1}`, exact: true })
}

export function settingsMenuOf(page: Page) {
  return page.getByRole('dialog', { name: 'Spielleitung' })
}

export async function closeSettings(page: Page) {
  await settingsMenuOf(page).getByRole('button', { name: 'Schließen', exact: true }).click()
  await expect(settingsMenuOf(page)).toHaveCount(0)
}

const DEFAULT_TEST_ROUND_POINTS = 10

export async function addTestRound(page: Page, points: number) {
  const menu = await openSettings(page, 'Playlist')
  const entries = menu.getByRole('listitem')
  const entriesBefore = await entries.count()
  await menu.getByRole('button', { name: 'Testrunde hinzufügen' }).click()
  await expect(entries).toHaveCount(entriesBefore + 1)
  if (points !== DEFAULT_TEST_ROUND_POINTS) {
    await setPointsOfTestRound(page, entriesBefore, points)
  }
  await closeSettings(page)
}

async function setPointsOfTestRound(page: Page, position: number, points: number) {
  const round = await entrySettingsOf(page, position)
  await round.getByLabel('Punkte').fill(String(points))
  await expect(
    (await showSettingsSection(page, 'Playlist')).getByRole('listitem').nth(position),
  ).toContainText(`${points} Punkte`)
}

export function scoreboardOf(page: Page) {
  return page.getByRole('region', { name: 'Punktestand' })
}

export function roundStartBandOf(page: Page) {
  return page.getByTestId('round-start-band')
}

const ROUND_START_BAND_TIMEOUT = 10_000
// Counts from before the start on, which on a busy runner takes a while itself.
const ROUND_START_TIMEOUT = 30_000

// The band follows a show moment of its own, apart from the state of the room, and stands for two
// seconds only: "no band" also holds before it arrives, so every device is watched at once until
// its band has come and gone.
export async function roundStartBandPlayed(
  round: { number: number; count: number },
  devices: Record<string, Page>,
  timeout = ROUND_START_BAND_TIMEOUT,
) {
  const title = `RUNDE ${round.number} von ${round.count}`
  const pages = Object.entries(devices)
  await Promise.all(
    pages.map(([name, page]) =>
      expect(
        roundStartBandOf(page).getByText(title, { exact: true }),
        `Startband „${title}“ ist auf ${name} nicht erschienen`,
      ).toBeVisible({ timeout }),
    ),
  )
  await Promise.all(
    pages.map(([name, page]) =>
      expect(
        roundStartBandOf(page),
        `Startband „${title}“ ist auf ${name} nicht verschwunden`,
      ).toHaveCount(0, { timeout: ROUND_START_BAND_TIMEOUT }),
    ),
  )
}

/**
 * Starts the round and waits until its band has come and gone. The devices are watched from before
 * the start on: whoever looks only after it may find the two seconds of the band already over.
 */
export async function startRoundAndWatchBand(
  start: () => Promise<unknown>,
  round: { number: number; count: number },
  devices: Record<string, Page>,
) {
  await Promise.all([roundStartBandPlayed(round, devices, ROUND_START_TIMEOUT), start()])
}

const BOARD_REVEAL_TIMEOUT = 10_000

// The view with a found answer reaches the devices before the show moment of its reveal, so the
// result can stand while the slot on the television has not begun to flip. The flip keeps its end
// state, so a finished flip tells that the show moment has played. The phones get each show moment
// before the television; their pop leaves no trace and is waited for by `settled`.
export async function boardRevealPlayed(position: number, televisions: Record<string, Page>) {
  await Promise.all(
    Object.entries(televisions).map(([name, page]) =>
      expect
        .poll(
          () =>
            page.evaluate((position) => {
              if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
                return true
              }
              const slot = [...document.querySelectorAll('.studio-board > li')].find(
                (item) => item.querySelector('.slot-number')?.textContent === String(position),
              )
              const animations = slot?.getAnimations({ subtree: true }) ?? []
              return (
                animations.some(
                  (animation) => (animation as CSSAnimation).animationName === 'flip-in',
                ) && animations.every((animation) => animation.playState === 'finished')
              )
            }, position),
          {
            message: `Platz ${position} hat sich auf ${name} nicht umgedreht`,
            timeout: BOARD_REVEAL_TIMEOUT,
          },
        )
        .toBe(true),
    ),
  )
}

type SurveyBoardChanges = { questions: number; boardSize: number; stealEnabled: boolean }

export async function addSurveyBoard(page: Page, changes: SurveyBoardChanges) {
  const menu = await openSettings(page, 'Playlist')
  const entries = menu.getByRole('listitem')
  const position = await entries.count()
  await menu.getByRole('button', { name: 'Umfragebrett hinzufügen' }).click()
  await expect(entries).toHaveCount(position + 1)
  const round = await entrySettingsOf(page, position)
  await round.getByLabel('Zahl der Fragen').fill(String(changes.questions))
  await round.getByLabel('Antworten auf dem Brett').selectOption(String(changes.boardSize))
  await round.getByLabel('Klauen erlaubt').setChecked(changes.stealEnabled)
  const questions = changes.questions === 1 ? '1 Frage' : `${changes.questions} Fragen`
  await expect(
    (await showSettingsSection(page, 'Playlist')).getByRole('listitem').nth(position),
  ).toContainText(questions)
  await closeSettings(page)
}

export async function addPosterRound(
  page: Page,
  { posterCount, secondsUntilSharp }: { posterCount: number; secondsUntilSharp: number },
) {
  const menu = await openSettings(page, 'Playlist')
  const entries = menu.getByRole('listitem')
  const position = await entries.count()
  await menu.getByRole('button', { name: 'Filmplakate hinzufügen' }).click()
  await expect(entries).toHaveCount(position + 1)
  const round = await entrySettingsOf(page, position)
  await round.getByLabel('Plakate', { exact: true }).selectOption('Echte Plakate von TMDB')
  await round.getByLabel('Plakate pro Runde').fill(String(posterCount))
  await round.getByLabel('Sekunden bis scharf').fill(String(secondsUntilSharp))
  await round.getByLabel('Hilfe ab Sekunde').fill('0')
  await expect(
    (await showSettingsSection(page, 'Playlist')).getByRole('listitem').nth(position),
  ).toContainText(posterCount === 1 ? '1 Plakat' : `${posterCount} Plakate`)
  await closeSettings(page)
}

export async function watchOn(screen: Page, memberOfRoom: Page) {
  await followInvitation(screen, memberOfRoom)
  await screen.getByRole('button', { name: 'Zuschauen' }).click()
  await expect(screen.getByRole('main', { name: 'Zuschaueransicht' })).toBeVisible()
}

/** Shows the question or the picture on the phones too, although a television shows it. */
export async function showOnPhonesToo(...phones: Page[]) {
  for (const page of phones) {
    await page.getByRole('button', { name: 'Auch hier zeigen' }).click()
  }
}

export async function playOnlyWesternsWithoutHelp(page: Page, position: number) {
  await openSettings(page, 'Playlist')
  const round = await entrySettingsOf(page, position)
  await round.getByLabel('Hilfe mit Titeln').uncheck()
  await round.getByLabel('Filmauswahl').selectOption({ label: 'Ein Genre' })
  await round.getByLabel('Genre').selectOption({ label: 'Western' })
  await expect(
    (await showSettingsSection(page, 'Playlist')).getByRole('listitem').nth(position),
  ).toContainText('Western')
  await closeSettings(page)
}

export async function switchHelpOff(page: Page, position: number) {
  await openSettings(page, 'Playlist')
  const round = await entrySettingsOf(page, position)
  await round.getByLabel('Hilfe mit Titeln').uncheck()
  // The playlist names no help; the form takes the settings of the room again once they arrive.
  await expect(round.getByLabel('Hilfe mit Titeln')).not.toBeChecked()
  await expect(round.getByRole('status')).toHaveText('✓ Gespeichert')
  await closeSettings(page)
}

export async function playOnlyWesternsWithHelpFromTheStart(page: Page, position: number) {
  await openSettings(page, 'Playlist')
  const round = await entrySettingsOf(page, position)
  await round.getByLabel('Hilfe mit Titeln').check()
  await round.getByLabel('Hilfe ab Sekunde').fill('0')
  await round.getByLabel('Titel in der Hilfe').fill('4')
  await round.getByLabel('Filmauswahl').selectOption({ label: 'Ein Genre' })
  await round.getByLabel('Genre').selectOption({ label: 'Western' })
  await expect(
    (await showSettingsSection(page, 'Playlist')).getByRole('listitem').nth(position),
  ).toContainText('Western')
  await closeSettings(page)
}

export function uniqueUsername() {
  return `e2e_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

export async function register(page: Page, username: string, password = 'geheim12') {
  await page.goto('/')
  await page.getByLabel('Benutzername').fill(username)
  await page.getByLabel('Passwort').fill(password)
  await page.getByRole('button', { name: 'Registrieren' }).click()
}

export async function expectSignedInAs(page: Page, username: string) {
  await expect(page.getByRole('region', { name: 'Konto' })).toContainText(
    `Angemeldet als ${username}`,
  )
}

/** Starts the evening and, as room admin, the first round at once without waiting on its card. */
export async function startEvening(admin: Page) {
  await admin.getByRole('button', { name: 'Abend starten' }).click()
  const startFirstRound = admin.getByRole('button', { name: 'Nächste Runde starten' })
  await startFirstRound.click()
  await expect(startFirstRound).toHaveCount(0)
}
