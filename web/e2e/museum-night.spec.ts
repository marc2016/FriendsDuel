import { expect, test, type Page } from '@playwright/test'
import {
  closeOpenDevices,
  closeSettings,
  device,
  entrySettingsOf,
  followInvitation,
  joinRoom,
  openRoom,
  openSettings,
  phone,
  playersIn,
  scoreboardOf,
  startEvening,
  watchOn,
} from './lobby'

test.afterEach(closeOpenDevices)

const TELEVISION = { viewport: { width: 1920, height: 1080 } }
const LAPTOP = { viewport: { width: 1366, height: 768 } }
const SHOTS = process.env.MUSEUM_NIGHT_SHOTS
const FOR_THE_PICTURES = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }

const SNEAKS = 'Schleich dich an die Bilder!'
const GUARDS = 'Du bist Wächter!'
const AT_THE_CAMERAS = 'Du sitzt an den Kameras!'
const PLAYING_WITH_BOTS =
  /\d+ von 11 Bildern (ist|sind) draußen|^Alarm |erwischt|hinaus!$|^Stromausfall!/

type Place = { x: number; y: number }

async function shot(page: Page, name: string) {
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` })
}

async function addMuseumNight(page: Page, seconds: number) {
  const menu = await openSettings(page, 'Playlist')
  await menu.getByRole('button', { name: 'Nacht im Museum hinzufügen' }).click()
  await expect(menu.getByRole('listitem')).toHaveCount(1)
  const round = await entrySettingsOf(page, 0)
  await round.getByLabel('Zeit je Hälfte (Sekunden)').fill(`${seconds}`)
  await closeSettings(page)
}

/** Where the own figure stands on the small plan. */
async function ownPlace(page: Page): Promise<Place> {
  const dot = page.getByTestId('plan-dot').last()
  const [x, y] = await Promise.all([dot.getAttribute('x'), dot.getAttribute('y')])
  return { x: Number(x) + 13, y: Number(y) + 13 }
}

const KEYS = { x: ['ArrowLeft', 'ArrowRight'], y: ['ArrowUp', 'ArrowDown'] } as const

// A slow machine notices late that a figure has arrived. So a walk stops early and may end this far
// away; the doors, the exits and the reach of a picture leave room for that.
const STOPS_BEFORE = 10
const FAR_ENOUGH = 18
const IN_REACH_OF_A_PICTURE = 24

// On a slow machine a figure still moves on, or is set back by the server, after its key is up.
async function standsStill(page: Page) {
  let last = await ownPlace(page)
  let same = 0
  await expect
    .poll(
      async () => {
        const now = await ownPlace(page)
        same = now.x === last.x && now.y === last.y ? same + 1 : 0
        last = now
        return same
      },
      { intervals: [150], timeout: 10_000 },
    )
    .toBeGreaterThanOrEqual(4)
}

/** Walks up or down, or to the side, and back again if it went too far. */
async function walk(page: Page, part: 'x' | 'y', goal: number, farEnough = FAR_ENOUGH) {
  let stopsBefore = STOPS_BEFORE
  await expect(async () => {
    const away = goal - (await ownPlace(page))[part]
    if (Math.abs(away) <= farEnough) return
    const key = KEYS[part][away < 0 ? 0 : 1]
    await page.keyboard.down(key)
    try {
      await expect
        .poll(async () => (goal - (await ownPlace(page))[part]) * Math.sign(away), {
          intervals: [40],
          timeout: 15_000,
        })
        .toBeLessThanOrEqual(stopsBefore)
    } finally {
      await page.keyboard.up(key)
    }
    await standsStill(page)
    const missed = goal - (await ownPlace(page))[part]
    // Went it too far, the next try lets go of the key earlier by just that much, or else later.
    stopsBefore -= missed * Math.sign(away)
    expect(Math.abs(missed)).toBeLessThanOrEqual(farEnough)
  }).toPass({ intervals: [50], timeout: 40_000 })
}

test('both sneak once, and a picture comes out through the exit', async ({ browser }) => {
  test.setTimeout(330_000)
  const anna = await (await device(browser, LAPTOP)).newPage()
  const ben = await phone(browser)
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await watchOn(screen, anna)
  await addMuseumNight(anna, 90)
  await startEvening(anna)

  // Chance decides who sneaks first.
  await expect(anna.getByText(SNEAKS).or(anna.getByText(GUARDS))).toBeVisible({ timeout: 20_000 })
  const annaSneaks = await anna.getByText(SNEAKS).isVisible()
  let brought = 0

  for (const half of [1, 2]) {
    const [sneaker, guard] = annaSneaks === (half === 1) ? [anna, ben] : [ben, anna]
    await expect(sneaker.getByText(SNEAKS)).toBeVisible({ timeout: 25_000 })
    await expect(guard.getByText(GUARDS)).toBeVisible()
    await expect(screen.getByText(/schleicht · (Rot|Blau) passt auf$/)).toBeVisible()
    await expect(screen.locator('canvas').first()).toBeVisible()
    await shot(screen, `tv-ready-${half}`)
    await expect(screen.getByText('0 von 5 Bildern sind draußen')).toBeVisible({ timeout: 10_000 })

    // The guard goes into a far corner and sees nobody.
    await guard.keyboard.down('ArrowRight')
    await expect(guard.getByTestId('plan-dot')).toHaveCount(1)

    // From the left exit a door leads straight to the upper left room; not every half has a
    // picture in one of these two rooms.
    const places = await sneaker.getByTestId('plan-picture').evaluateAll((pictures) =>
      pictures.map((picture) => ({
        x: Number(picture.getAttribute('x')) + 11,
        y: Number(picture.getAttribute('y')) + 24,
      })),
    )
    expect(places).toHaveLength(5)
    const picture = places.find(({ x }) => x < 235)
    if (picture) {
      const inTheRoom = picture.y + 24
      await walk(sneaker, 'y', inTheRoom)
      await walk(sneaker, 'x', picture.x, IN_REACH_OF_A_PICTURE)
      // Up to the wall, which nobody can walk through.
      await sneaker.keyboard.down('ArrowUp')
      await expect(sneaker.getByRole('button', { name: 'Abhängen' })).toBeEnabled()
      await standsStill(sneaker)
      await sneaker.keyboard.up('ArrowUp')
      await expect(sneaker.getByRole('button', { name: 'Abhängen' })).toBeEnabled()
      await shot(sneaker, `sneaking-${half}`)
      await sneaker.keyboard.down(' ')
      await expect(sneaker.getByText(/^In deinem Rucksack: 1 Bild/)).toBeVisible({
        timeout: 20_000,
      })
      await sneaker.keyboard.up(' ')
      await walk(sneaker, 'y', inTheRoom)
      await walk(sneaker, 'x', 121)
      await shot(sneaker, `carrying-${half}`)
      await shot(screen, `tv-playing-${half}`)
      // Down to the wall as well: the mat of the exit lies right in front of it.
      await sneaker.keyboard.down('ArrowDown')
      await expect(screen.getByText('1 von 5 Bildern ist draußen')).toBeVisible({
        timeout: 20_000,
      })
      await sneaker.keyboard.up('ArrowDown')
      brought += 1
    }
    await guard.keyboard.up('ArrowRight')
    await shot(guard, `guarding-${half}`)
    await sneaker.getByRole('button', { name: 'Strom aus' }).click()
    await expect(sneaker.getByRole('button', { name: 'Strom war schon aus' })).toBeDisabled()
    await expect(screen.getByText('Stromausfall! Die Kameras sind aus.')).toBeVisible()
    await expect(screen.getByRole('region', { name: 'Ergebnis' })).toContainText(
      `${half}. Hälfte: ${sneaker === anna ? 'Rot' : 'Blau'} holt ${picture ? 1 : 0} von 5`,
      { timeout: 100_000 },
    )
    await shot(screen, `tv-result-${half}`)
  }
  await expect(scoreboardOf(anna)).toContainText(brought === 2 ? '10' : /[1-9]/, {
    timeout: 30_000,
  })
})

test('with bots around her a player turns a camera in one half and sneaks in the other', async ({
  browser,
}) => {
  test.setTimeout(240_000)
  const anna = await phone(browser, SHOTS ? FOR_THE_PICTURES : {})
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  const players = await openSettings(anna, 'Spieler')
  const addBot = players.getByRole('region', { name: 'Bot dazuholen' })
  for (let bots = 1; bots <= 5; bots += 1) {
    await addBot.getByRole('button', { name: 'Bot hinzufügen' }).click()
    await expect(players.getByText(/^Bot · /)).toHaveCount(bots)
  }
  await closeSettings(anna)
  await watchOn(screen, anna)
  await addMuseumNight(anna, 30)
  await startEvening(anna)

  for (const half of [1, 2]) {
    await expect(anna.getByText(SNEAKS).or(anna.getByText(AT_THE_CAMERAS))).toBeVisible({
      timeout: 40_000,
    })
    const sneaks = await anna.getByText(SNEAKS).isVisible()
    // News of the bots, such as an alarm, stand in the place of the number of pictures for seconds.
    await expect(screen.getByText(PLAYING_WITH_BOTS)).toBeVisible({ timeout: 10_000 })
    if (sneaks) {
      await expect(anna.getByRole('button', { name: 'Strom aus' })).toBeEnabled()
      await expect(anna.getByTestId('stick')).toBeVisible()
      if (SHOTS) await anna.waitForTimeout(6_000)
      await shot(anna, `phone-sneak-${half}`)
    } else {
      const second = anna.getByRole('button', { name: 'Kam. 2' })
      await expect(second).toBeVisible()
      await second.click()
      await expect(second).toHaveAttribute('aria-pressed', 'true')
      await expect(anna.getByText('Kamera 2: Saal der Krone')).toBeVisible()
      await anna.getByRole('button', { name: 'Kam. 1' }).click()
      await anna.getByRole('button', { name: 'Nach rechts drehen' }).click()
      if (SHOTS) {
        await anna
          .getByText(/^Da ist /)
          .waitFor({ timeout: 20_000 })
          .catch(() => {})
      }
      await shot(anna, `phone-camera-${half}`)
    }
    await shot(screen, `tv-bots-${half}`)
    await expect(screen.getByRole('region', { name: 'Ergebnis' })).toContainText(
      new RegExp(`${half}\\. Hälfte: (Rot|Blau) holt \\d+ von 11`),
      { timeout: 45_000 },
    )
  }
})
