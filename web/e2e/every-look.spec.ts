import {
  expect,
  test,
  type Browser,
  type BrowserContextOptions,
  type Locator,
  type Page,
} from '@playwright/test'
import { FAKE_WESTERN, POSTER_APP_PORT } from './fakeTmdb'
import {
  addPosterRound,
  addSurveyBoard,
  addTestRound,
  boardRevealPlayed,
  chooseLook,
  closeOpenDevices,
  closeSettings,
  device,
  followInvitation,
  joinRoom,
  LOOK_IDS,
  type LookName,
  openRoom,
  openSettings,
  phone,
  playersIn,
  playOnlyWesternsWithHelpFromTheStart,
  roundStartBandOf,
  roundStartBandPlayed,
  SETTINGS_SECTIONS,
  showSettingsSection,
  watchOn,
} from './lobby'
import {
  cutTextsUnderFigures,
  expectNoHorizontalScrolling,
  expectTextContrastOfAtLeast4_5,
  overlappingPiecesOn,
  settled,
} from './helpers'

test.use({ baseURL: `http://localhost:${POSTER_APP_PORT}` })
test.afterEach(closeOpenDevices)

const TELEVISION = { viewport: { width: 1920, height: 1080 } }
const SMALL_PHONE = { viewport: { width: 360, height: 640 } }
const TABLET = { viewport: { width: 1024, height: 768 } }
const TEST_ROUND_APP = 'http://localhost:5173'

type Look = { name: LookName; frameTop: string }
const LOOKS: Look[] = [
  { name: 'Pixel', frameTop: '#a99cff' },
  { name: 'Primetime', frameTop: '#f6dd8e' },
  { name: 'Comic-Pop', frameTop: '#111111' },
]

type Phase =
  | 'Lobby'
  | 'Umfragebrett mit falscher Antwort'
  | 'Umfragebrett mit Antwort'
  | 'Pause'
  | 'Filmplakate'
  | 'Filmplakate mit falschem Titel'
  | 'Ergebnis'
type Devices = { screen: Page; phones: Page[] }
type Check = (phase: Phase, devices: Devices) => Promise<void>

async function playEveningOfSurveyBoardAndPosters(
  browser: Browser,
  look: Look,
  check: Check,
  settings: BrowserContextOptions = {},
) {
  test.setTimeout(180_000)
  const anna = await phone(browser, { ...SMALL_PHONE, ...settings })
  const ben = await phone(browser, { ...SMALL_PHONE, ...settings })
  const screen = await (await device(browser, { ...TELEVISION, ...settings })).newPage()
  const devices = { screen, phones: [anna, ben] }
  const checkIn = (phase: Phase) => test.step(phase, () => check(phase, devices))
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await watchOn(screen, anna)
  await addSurveyBoard(anna, { questions: 1, boardSize: 3, stealEnabled: false })
  await addPosterRound(anna, { posterCount: 1, secondsUntilSharp: 60 })
  await playOnlyWesternsWithHelpFromTheStart(anna, 1)
  if (look.name !== 'Pixel') {
    await chooseLook(anna, look.name)
  }
  for (const page of [anna, ben, screen]) {
    await expect(page.locator('html')).toHaveAttribute('data-look', LOOK_IDS[look.name])
  }
  await checkIn('Lobby')

  await anna.getByRole('button', { name: 'Abend starten' }).click()
  await roundStartBandPlayed({ number: 1, count: 2 }, { Anna: anna, Ben: ben, Fernseher: screen })
  await anna.getByRole('button', { name: 'Buzzer' }).click()
  await anna.getByLabel('Antwort', { exact: true }).fill('Zzzz Quatsch')
  await anna.getByRole('button', { name: 'Abschicken' }).click()
  await expect(screen.getByText('Anna: „Zzzz Quatsch“ – nicht auf dem Brett')).toBeVisible()
  await checkIn('Umfragebrett mit falscher Antwort')
  await anna.getByRole('button', { name: 'Doch richtig' }).click()
  await anna
    .getByRole('group', { name: 'Doch richtig' })
    .getByRole('button', { name: 'Platz 1' })
    .click()
  await expect(screen.getByText(/vom Raum-Admin anerkannt: Platz 1/)).toBeVisible()
  await boardRevealPlayed(1, { Fernseher: screen })
  await checkIn('Umfragebrett mit Antwort')

  await anna.getByRole('button', { name: 'Runde überspringen' }).click()
  await expect(anna.getByRole('region', { name: 'Als Nächstes' })).toBeVisible()
  await checkIn('Pause')

  await anna.getByRole('button', { name: 'Nächste Runde starten' }).click()
  await roundStartBandPlayed({ number: 2, count: 2 }, { Anna: anna, Ben: ben, Fernseher: screen })
  const help = screen.getByRole('list', { name: 'Hilfe' })
  await expect(help.getByRole('listitem')).toHaveCount(4)
  await checkIn('Filmplakate')
  await anna.getByRole('button', { name: 'Buzzer' }).click()
  await anna
    .getByRole('list', { name: 'Hilfe' })
    .getByRole('button')
    .filter({ hasNotText: FAKE_WESTERN.title })
    .first()
    .click()
  await expect(screen.getByText('Gesperrt: Anna')).toBeVisible()
  await checkIn('Filmplakate mit falschem Titel')
  await ben.getByRole('button', { name: 'Buzzer' }).click()
  await ben.getByRole('button', { name: FAKE_WESTERN.title }).click()
  for (const page of [anna, ben, screen]) {
    await expect(page.getByRole('heading', { name: 'Blau gewinnt' })).toBeVisible({
      timeout: 10_000,
    })
  }
  await checkIn('Ergebnis')
}

type RoomOfAnnabell = { annabell: Page; ben: Page; screens: Page[] }

// Annabell opens the room and plays for Rot with her teammates, Ben plays for Blau, and two screens
// watch: a tablet and a television. One teammate may have lost the connection.
async function seatRoomOfAnnabell(
  browser: Browser,
  look: Look,
  teammates: string[],
  absent?: string,
): Promise<RoomOfAnnabell> {
  const annabell = await phone(browser, SMALL_PHONE)
  await openRoom(annabell, 'Annabell', 'Rot')
  const red = new Map<string, Page>()
  for (const teammate of teammates) {
    const player = await phone(browser, SMALL_PHONE)
    await followInvitation(player, annabell)
    await joinRoom(player, teammate, 'Rot')
    red.set(teammate, player)
  }
  const ben = await phone(browser, SMALL_PHONE)
  await followInvitation(ben, annabell)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(annabell, 'Rot')).toHaveCount(teammates.length + 1)
  await expect(playersIn(annabell, 'Blau')).toHaveText(['Ben'])
  if (absent) {
    await red.get(absent)!.close()
    await expect(seatOf(annabell, absent)).toContainText('Abwesend')
  }
  const screens: Page[] = []
  for (const size of [TABLET, TELEVISION]) {
    const screen = await (await device(browser, size)).newPage()
    await watchOn(screen, annabell)
    screens.push(screen)
  }
  await addTestRound(annabell, 10)
  await addTestRound(annabell, 10)
  if (look.name !== 'Pixel') {
    await chooseLook(annabell, look.name)
  }
  for (const page of [annabell, ben, ...screens]) {
    await expect(page.locator('html')).toHaveAttribute('data-look', LOOK_IDS[look.name])
  }
  return { annabell, ben, screens }
}

type Badges = { nickname: string; badge: string }[]

// Looks at every podium of the phones of Annabell and Ben and of both screens in the lobby, the
// round and the pause: no text below a figure is cut short, and the given badges show up whole.
// Nicknames in a team of more than four may end with "…" on their second line.
async function playTwoRoundsCheckingTheTextsBelowTheFigures(
  { annabell, ben, screens }: RoomOfAnnabell,
  badges: Badges,
  clampableNicknames: string[] = [],
) {
  const devices = [annabell, ben, ...screens]
  const checkIn = (phase: string) =>
    test.step(phase, async () => {
      for (const page of devices) {
        await expect(page.getByRole('region', { name: /^Team / }).first()).toBeVisible()
        const cut = await cutTextsUnderFigures(page)
        expect(
          cut.filter((text) => !clampableNicknames.some((nickname) => text === `„${nickname}“`)),
          phase,
        ).toEqual([])
      }
      for (const page of [annabell, ...screens]) {
        for (const { nickname, badge } of badges) {
          await expectBadgeShown(seatOf(page, nickname).first(), badge, phase)
        }
      }
    })
  await checkIn('Lobby')

  await annabell.getByRole('button', { name: 'Abend starten' }).click()
  // Only the screens must show the band: with a dozen phones open, a busy phone may draw the
  // two seconds of the band too late to be seen. The texts below the figures do not depend on it.
  await roundStartBandPlayed({ number: 1, count: 2 }, { Tablet: screens[0], Fernseher: screens[1] })
  for (const page of [annabell, ben]) {
    await expect(roundStartBandOf(page)).toBeHidden({ timeout: 10_000 })
  }
  await checkIn('Runde')

  await annabell.getByRole('button', { name: 'Runde überspringen' }).click()
  await expect(annabell.getByRole('region', { name: 'Als Nächstes' })).toBeVisible()
  await checkIn('Pause')
}

function seatOf(page: Page, nickname: string) {
  return page.getByRole('listitem').filter({ has: page.getByRole('img', { name: nickname }) })
}

// A badge shows its whole text or its symbol; screen readers read its text either way.
async function expectBadgeShown(seat: Locator, name: string, phase: string) {
  const badge = seat.getByTestId('badge').filter({ hasText: name })
  await expect(badge, phase).toBeVisible()
  expect((await badge.boundingBox())!.width, phase).toBeGreaterThan(16)
}

async function inEverySectionOfTheRoomMenu(page: Page, check: (menu: Locator) => Promise<void>) {
  const menu = await openSettings(page, SETTINGS_SECTIONS[0])
  for (const section of SETTINGS_SECTIONS) {
    await test.step(`Raum-Menü: ${section}`, async () => {
      await showSettingsSection(page, section)
      await check(menu)
    })
  }
  await closeSettings(page)
}

function allOf({ screen, phones }: Devices) {
  return [screen, ...phones]
}

for (const look of LOOKS) {
  test.describe(look.name, () => {
    test('lobby, a survey board, the pause, a poster round and the result show the look of the room on the television and the phones', async ({
      browser,
    }) => {
      await playEveningOfSurveyBoardAndPosters(browser, look, async (phase, devices) => {
        for (const page of allOf(devices)) {
          await expect(page.getByTestId('look-backdrop'), phase).toHaveAttribute(
            'data-backdrop',
            LOOK_IDS[look.name],
          )
          expect(
            await page.evaluate(() =>
              getComputedStyle(document.documentElement).getPropertyValue('--frame-top'),
            ),
            phase,
          ).toBe(look.frameTop)
        }
      })
    })

    test('a 360 × 640 phone never scrolls sideways on the join page, in the lobby, the room menu, both round views, the pause and the result', async ({
      browser,
    }) => {
      await playEveningOfSurveyBoardAndPosters(browser, look, async (phase, { phones }) => {
        const [anna] = phones
        for (const page of phones) {
          await expectNoHorizontalScrolling(page)
        }
        if (phase === 'Lobby') {
          const newcomer = await phone(browser, SMALL_PHONE)
          await followInvitation(newcomer, anna)
          await expectNoHorizontalScrolling(newcomer)
        }
        if (phase === 'Lobby' || phase === 'Umfragebrett mit Antwort') {
          await inEverySectionOfTheRoomMenu(anna, async (menu) => {
            await expectNoHorizontalScrolling(anna)
            await expect(
              menu.getByRole('button', { name: 'Schließen', exact: true }),
            ).toBeInViewport({ ratio: 1 })
          })
        }
      })
    })

    test('every text on the television and the phones keeps 4.5 to 1 contrast in every phase and in the room menu, big digits included', async ({
      browser,
    }) => {
      await playEveningOfSurveyBoardAndPosters(browser, look, async (phase, devices) => {
        const [anna] = devices.phones
        if (phase === 'Ergebnis') {
          await expect(devices.screen.getByTestId('confetti')).toBeHidden({ timeout: 6_000 })
        }
        for (const page of allOf(devices)) {
          await settled(page)
          await expectTextContrastOfAtLeast4_5(page)
        }
        if (phase === 'Lobby' || phase === 'Umfragebrett mit Antwort') {
          await inEverySectionOfTheRoomMenu(anna, async () => {
            await settled(anna)
            await expectTextContrastOfAtLeast4_5(anna)
          })
        }
      })
    })

    test('on the television no texts, podiums, figures or controls cover each other in any phase, show moments included', async ({
      browser,
    }) => {
      await playEveningOfSurveyBoardAndPosters(browser, look, async (_, { screen }) => {
        expect(await overlappingPiecesOn(screen)).toEqual([])
      })
    })

    test.describe('with test rounds', () => {
      test.use({ baseURL: TEST_ROUND_APP })

      test('no nickname or badge below a figure is cut short on a 360 × 640 phone, a tablet or the television in the lobby, the round and the pause, with the room admin Annabell in a team of two', async ({
        browser,
      }) => {
        test.setTimeout(180_000)
        const room = await seatRoomOfAnnabell(browser, look, ['Cleo'])

        await playTwoRoundsCheckingTheTextsBelowTheFigures(room, [
          { nickname: 'Annabell', badge: 'Raum-Admin' },
        ])
      })

      test('no nickname or badge below a figure is cut short on a 360 × 640 phone, a tablet or the television in the lobby, the round and the pause, in a team of eleven with an absent player', async ({
        browser,
      }) => {
        test.setTimeout(180_000)
        const teammates = Array.from({ length: 10 }, (_, place) => `Kai ${place + 2}`)
        const room = await seatRoomOfAnnabell(browser, look, teammates, 'Kai 11')

        await playTwoRoundsCheckingTheTextsBelowTheFigures(
          room,
          [
            { nickname: 'Annabell', badge: 'Raum-Admin' },
            { nickname: 'Kai 11', badge: 'Abwesend' },
          ],
          ['Annabell', ...teammates],
        )
      })
    })

    test('with animations turned off nothing moves on the television and the phones in any phase, show moments included', async ({
      browser,
    }) => {
      await playEveningOfSurveyBoardAndPosters(
        browser,
        look,
        async (phase, devices) => {
          for (const page of allOf(devices)) {
            const moving = await page.evaluate(() =>
              document
                .getAnimations()
                .filter((animation) => animation.playState === 'running')
                .map((animation) => (animation as CSSAnimation).animationName ?? 'transition'),
            )
            expect(moving, phase).toEqual([])
          }
        },
        { reducedMotion: 'reduce' },
      )
    })
  })
}
