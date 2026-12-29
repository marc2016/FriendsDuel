import { expect, test, type Locator, type Page } from '@playwright/test'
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
const SHOTS = process.env.ISLAND_DUEL_SHOTS

async function shot(page: Page, name: string) {
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` })
}

function islandOf(page: Page) {
  return page.getByRole('img', { name: /^Die Insel\./ })
}

function placesOf(page: Page) {
  return page.getByRole('button', { name: /Bauplatz/ })
}

function stockOf(page: Page) {
  return page.getByRole('group', { name: /^Vorrat von Team/ })
}

/** Presses unless the round has gone on meanwhile, which takes the button away. */
async function press(button: Locator) {
  await button.click({ timeout: 1000 }).catch(() => undefined)
}

async function isChosen(button: Locator) {
  const pressed = button.getAttribute('aria-pressed', { timeout: 500 }).catch(() => null)
  return (await pressed) === 'true'
}

/** Does the next useful thing on this device, if it is its turn. */
async function play(page: Page) {
  const roll = page.getByRole('button', { name: 'Würfeln!' })
  if (await roll.isVisible()) return press(roll)
  const buttons = page.getByRole('group', { name: 'Bauen', exact: true })
  if (!(await buttons.isVisible())) return
  for (const name of [/^Burg für/, /^Dorf für/, /^Weg für/]) {
    const button = buttons.getByRole('button', { name })
    if (!(await button.isEnabled({ timeout: 500 }).catch(() => false))) continue
    // Pressing a chosen building once more would put it away again, places and all.
    if (!(await isChosen(button))) await press(button)
    return press(placesOf(page).last())
  }
  await press(page.getByRole('button', { name: 'Fertig' }))
}

async function villagesOn(page: Page) {
  const island = (await islandOf(page).getAttribute('aria-label')) ?? ''
  return [...island.matchAll(/Dörfer (\d+)/g)].reduce((sum, [, count]) => sum + Number(count), 0)
}

test('two teams settle the island on a laptop and phones while the TV shows it', async ({
  browser,
}) => {
  test.setTimeout(150_000)
  const anna = await (await device(browser, LAPTOP)).newPage()
  const ben = await phone(browser)
  const clara = await phone(browser)
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await followInvitation(clara, anna)
  await joinRoom(clara, 'Clara', 'Rot')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await watchOn(screen, anna)
  const menu = await openSettings(anna, 'Playlist')
  await menu.getByRole('button', { name: 'Insel-Duell hinzufügen' }).click()
  await expect(menu.getByRole('listitem')).toHaveCount(1)
  const round = await entrySettingsOf(anna, 0)
  await round.getByLabel('Höchstens so viele Runden').fill(SHOTS ? '7' : '4')
  await closeSettings(anna)
  await startEvening(anna)

  await expect(islandOf(screen)).toBeVisible({ timeout: 20_000 })
  await expect(islandOf(ben)).toBeVisible()

  // Four villages are founded; meanwhile a teammate says where they would build.
  let tipped = false
  for (let founded = 0; founded < 4; founded += 1) {
    const builder = await test.step('find the builder', async () => {
      let found: Page | undefined
      await expect(async () => {
        for (const page of [anna, ben, clara]) {
          if (await page.getByText('Setz euer Dorf!').isVisible()) found = page
        }
        expect(found).toBeDefined()
      }).toPass()
      return found!
    })
    if (!tipped && builder !== ben) {
      const helper = builder === anna ? clara : anna
      await placesOf(helper).nth(6).click()
      const tip = helper === anna ? 'Anna' : 'Clara'
      await expect(builder.getByText(tip, { exact: true }).last()).toBeVisible()
      await shot(builder, builder === anna ? 'pc-tip' : 'phone-tip')
      tipped = true
    }
    if (founded === 0) await shot(builder, 'first-village')
    await placesOf(builder)
      .nth(5 + founded * 6)
      .click()
    for (const page of [screen, anna, ben, clara]) {
      await expect.poll(() => villagesOn(page)).toBe(founded + 1)
    }
  }
  expect(tipped).toBe(true)

  // Wood and clay for two roads lie ready.
  await expect(stockOf(ben)).toHaveAccessibleName(/2 Holz, 2 Lehm/)
  const shots = new Set<string>()
  const once = async (page: Page, name: string) => {
    if (SHOTS && !shots.has(name)) {
      shots.add(name)
      await shot(page, name)
    }
  }
  const result = screen.getByText(/gewinnt die Insel!|Unentschieden!/)
  await expect(async () => {
    const number = Number(
      (
        await screen
          .getByText(/^Runde \d+ von [47]$/)
          .first()
          .textContent({ timeout: 500 })
          .catch(() => '')
      )?.split(' ')[1] ?? 0,
    )
    if (number >= 4) {
      if (await screen.getByText(/Ernte/).isVisible()) await once(screen, 'tv-harvest')
      for (const [page, name] of [
        [ben, 'phone-building'],
        [anna, 'pc-building'],
      ] as const) {
        const road = page.getByRole('button', { name: /^Weg für/ })
        if ((await road.isVisible()) && (await road.isEnabled())) {
          if (!(await isChosen(road))) await press(road)
          await once(page, name)
          await once(screen, 'tv-building')
        }
      }
    }
    await Promise.all([anna, ben, clara].map(play))
    await expect(result).toBeVisible({ timeout: 100 })
  }).toPass({ timeout: 110_000, intervals: [100] })
  await expect(ben.getByRole('region', { name: 'Ergebnis' })).toContainText('Rot: ')
  await expect(islandOf(screen)).toHaveAccessibleName(/Wege [1-9]/)
  await shot(screen, 'tv-result')
  await shot(ben, 'phone-result')
  await expect(scoreboardOf(anna)).toContainText('20', { timeout: 30_000 })
})
