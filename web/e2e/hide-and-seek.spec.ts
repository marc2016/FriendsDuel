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
const SHOTS = process.env.HIDE_AND_SEEK_SHOTS

async function shot(page: Page, name: string) {
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` })
}

async function addHideAndSeek(page: Page) {
  const menu = await openSettings(page, 'Playlist')
  await menu.getByRole('button', { name: 'Versteckspiel hinzufügen' }).click()
  await expect(menu.getByRole('listitem')).toHaveCount(1)
  const round = await entrySettingsOf(page, 0)
  await round.getByLabel('Verstecken (Sekunden)').fill('15')
  await round.getByLabel('Suchen (Sekunden)').fill('30')
  await closeSettings(page)
}

test('one hides as a barrel and is caught, then the other runs away and stays hidden', async ({
  browser,
}) => {
  test.setTimeout(240_000)
  const anna = await (await device(browser, LAPTOP)).newPage()
  const ben = await phone(browser)
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await watchOn(screen, anna)
  await addHideAndSeek(anna)
  await startEvening(anna)

  // Chance decides who hides first.
  const hides = 'Versteck dich!'
  const memorises = 'Merk dir, was wo steht!'
  await expect(anna.getByText(hides).or(anna.getByText(memorises))).toBeVisible({ timeout: 20_000 })
  const annaHides = await anna.getByText(hides).isVisible()
  const [hider, hiderName, seeker, seekerName] = annaHides
    ? [anna, 'Anna', ben, 'Ben']
    : [ben, 'Ben', anna, 'Anna']
  await expect(seeker.getByText(memorises)).toBeVisible()
  await expect(
    screen.getByRole('img', { name: 'Karte der Welt mit allen Gegenständen' }),
  ).toBeVisible()
  await hider.getByRole('button', { name: 'Fass' }).click()
  await expect(hider.getByRole('button', { name: 'Fass', pressed: true })).toBeVisible()
  await expect(hider.locator('canvas').first()).toBeVisible()
  await shot(hider, 'hiding')
  await shot(seeker, 'memorising')
  await shot(screen, 'tv-hiding')

  // Both start at the same place, so the barrel stands in the glow of the torch.
  const caught = seeker.getByRole('button', { name: 'Erwischt!' })
  await expect(caught).toBeEnabled({ timeout: 25_000 })
  await expect(screen.getByText(/^Team (Rot|Blau) sucht/)).toBeVisible()
  await shot(seeker, 'seeking')
  await shot(hider, 'hidden')
  await shot(screen, 'tv-seeking')
  await caught.click()
  await expect(screen.getByText(`${hiderName} war ein Fass · gefunden`)).toBeVisible()
  await shot(screen, 'tv-reveal')
  await expect(screen.getByRole('region', { name: 'Ergebnis' })).toContainText('findet 1 von 1')

  // The second half: the other one runs, and the first try to catch goes wrong.
  await expect(seeker.getByText(hides)).toBeVisible({ timeout: 20_000 })
  await seeker.keyboard.down('ArrowDown')
  await seeker.keyboard.down('ArrowLeft')
  await seeker.waitForTimeout(3_000)
  await seeker.keyboard.up('ArrowDown')
  await seeker.keyboard.up('ArrowLeft')
  const wrong = hider.getByRole('button', { name: 'Erwischt!' })
  await expect(wrong).toBeEnabled({ timeout: 25_000 })
  await wrong.click()
  await expect(hider.getByRole('button', { name: 'Licht aus …' })).toBeDisabled()
  await expect(screen.getByText(`${hiderName} liegt daneben: Licht aus!`)).toBeVisible()
  // Without light a seeker can still walk, which the dot on the small map follows.
  const dot = hider.getByRole('img', { name: 'Kleine Karte' }).getByTestId('map-dot')
  const before = await dot.getAttribute('style')
  await hider.keyboard.down('ArrowRight')
  await expect(dot).not.toHaveAttribute('style', before!)
  await hider.waitForTimeout(1_000)
  await hider.keyboard.up('ArrowRight')
  await expect(wrong).toBeEnabled({ timeout: 10_000 })
  await shot(hider, 'seeking-later')
  await shot(screen, 'tv-seeking-later')
  await expect(
    screen.getByText(`${seekerName} hatte sich hier geduckt · nicht gefunden`),
  ).toBeVisible({ timeout: 45_000 })
  await expect(scoreboardOf(anna)).toContainText('20', { timeout: 30_000 })
})

test('a player alone is sought and found by a bot, which hides from her as well', async ({
  browser,
}) => {
  test.setTimeout(240_000)
  const anna = await (await device(browser, LAPTOP)).newPage()
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  const players = await openSettings(anna, 'Spieler')
  const addBot = players.getByRole('region', { name: 'Bot dazuholen' })
  await addBot.getByRole('button', { name: 'Schwer' }).click()
  await addBot.getByRole('button', { name: 'Bot hinzufügen' }).click()
  await expect(players.getByText('Bot · Schwer')).toBeVisible()
  await closeSettings(anna)
  await watchOn(screen, anna)
  await addHideAndSeek(anna)
  await startEvening(anna)

  // Chance decides who hides first. Anna stays where everybody starts, in the way of the bot.
  const foundAnna = screen.getByText('Anna hatte sich hier geduckt · gefunden')
  const byte = screen.getByText(/^Byte (war|hatte sich).* · nicht gefunden$/)
  await expect(foundAnna.or(byte)).toBeVisible({ timeout: 90_000 })
  const annaFirst = await foundAnna.isVisible()
  await shot(screen, annaFirst ? 'tv-bot-found-anna' : 'tv-bot-hidden')
  await expect(annaFirst ? byte : foundAnna).toBeVisible({ timeout: 90_000 })
  await shot(screen, annaFirst ? 'tv-bot-hidden' : 'tv-bot-found-anna')
})
