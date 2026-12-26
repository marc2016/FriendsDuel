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
const SHOTS = process.env.SNOWBALL_FIGHT_SHOTS

async function shot(page: Page, name: string) {
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` })
}

function fieldOf(page: Page) {
  return page.getByRole('img', { name: 'Das verschneite Feld mit beiden Teams' })
}

function ballsOf(page: Page) {
  return page.getByRole('group', { name: 'Schneebälle' }).getByRole('button')
}

/** Pulls away from the other team, so that the ball flies straight across. */
async function pull(page: Page, part: number) {
  const box = (await fieldOf(page).boundingBox())!
  const leftSide = await page.evaluate(() => document.body.dataset.side !== 'right')
  const from = { x: box.x + box.width / 2, y: box.y + box.height / 2 }
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  const far = (box.width / 480) * 130 * part * (leftSide ? -1 : 1)
  await page.mouse.move(from.x + far, from.y, { steps: 4 })
}

async function rememberSide(page: Page) {
  const headline = page.getByText(/^Du stehst (links|rechts)!$/)
  await expect(headline).toBeVisible({ timeout: 20_000 })
  const right = (await headline.textContent())!.includes('rechts')
  await page.evaluate((side) => (document.body.dataset.side = side), right ? 'right' : 'left')
}

test('two players throw snowballs with mouse and thumb while the TV shows the field', async ({
  browser,
}) => {
  test.setTimeout(150_000)
  const anna = await (await device(browser, LAPTOP)).newPage()
  const ben = await phone(browser)
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await watchOn(screen, anna)
  const menu = await openSettings(anna, 'Playlist')
  await menu.getByRole('button', { name: 'Schneeballschlacht hinzufügen' }).click()
  await expect(menu.getByRole('listitem')).toHaveCount(1)
  const round = await entrySettingsOf(anna, 0)
  await round.getByLabel('Zeit (Sekunden)').fill('40')
  await closeSettings(anna)
  await startEvening(anna)

  await rememberSide(anna)
  await rememberSide(ben)
  await expect(screen.getByText('Gleich fliegt der Schnee!')).toBeVisible()
  await expect(screen.locator('canvas').first()).toBeVisible()
  await expect(ballsOf(ben)).toHaveCount(3)
  await expect(ballsOf(ben).first()).toHaveAccessibleName('Größe 2')
  await expect(anna.getByText('0 Punkte', { exact: true })).toBeVisible({ timeout: 15_000 })

  // Ben pulls on his phone, lets go and stands still until his ball is gone.
  await pull(ben, 0.6)
  await shot(ben, 'phone-aiming')
  await ben.mouse.up()
  await expect(ballsOf(ben)).toHaveCount(2)
  await expect(ben.getByText('Dein Ball fliegt …')).toBeVisible()
  await ben.waitForTimeout(500)
  await shot(screen, 'tv-playing')
  await expect(ben.getByText('Dein Ball fliegt …')).toBeHidden({ timeout: 6_000 })

  // He holds the button until the ball in the making is large.
  const form = (await ben.getByRole('button', { name: 'Formen (halten)' }).boundingBox())!
  await ben.mouse.move(form.x + form.width / 2, form.y + form.height / 2)
  await ben.mouse.down()
  await expect(ben.getByText('Größe 3', { exact: true })).toBeVisible({ timeout: 6_000 })
  await shot(ben, 'phone-forming')
  await ben.mouse.up()
  await expect(ballsOf(ben)).toHaveCount(3)

  // Anna throws until she hits; both stand on the same line, so the strength decides.
  await expect(async () => {
    if ((await ballsOf(anna).count()) === 0) {
      await anna.keyboard.down('Space')
      await anna.waitForTimeout(900)
      await anna.keyboard.up('Space')
    }
    await pull(anna, 0.5 + 0.02 * (await ballsOf(anna).count()))
    await shot(anna, 'desktop-aiming')
    await anna.mouse.up()
    await expect(anna.getByText(/^[1-9]\d* Punkte?$|getroffen!/)).toBeVisible({ timeout: 3_500 })
  }).toPass({ timeout: 30_000 })

  await expect(screen.getByRole('region', { name: 'Ergebnis' })).toContainText('Anna', {
    timeout: 45_000,
  })
  await shot(screen, 'tv-result')
  await shot(ben, 'phone-result')
  await expect(scoreboardOf(anna)).toContainText(/[1-9]/, { timeout: 30_000 })
})
