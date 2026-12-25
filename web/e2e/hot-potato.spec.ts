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
  showSettingsSection,
  startEvening,
  watchOn,
} from './lobby'

test.afterEach(closeOpenDevices)

const TELEVISION = { viewport: { width: 1920, height: 1080 } }
const SHOTS = process.env.HOT_POTATO_SHOTS

async function shot(page: Page, name: string) {
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` })
}

async function addHotPotato(page: Page, passes: number) {
  const menu = await openSettings(page, 'Playlist')
  const entries = menu.getByRole('listitem')
  const position = await entries.count()
  await menu.getByRole('button', { name: 'Heiße Kartoffel hinzufügen' }).click()
  await expect(entries).toHaveCount(position + 1)
  const round = await entrySettingsOf(page, position)
  await round.getByLabel('Durchgänge').fill(String(passes))
  await expect(
    (await showSettingsSection(page, 'Playlist')).getByRole('listitem').nth(position),
  ).toContainText(`${passes === 1 ? '1 Durchgang' : `${passes} Durchgänge`} · 20 Punkte je Platzer`)
  await closeSettings(page)
}

/** Taps until the potato is cool, one press about every 150 ms as a human would. */
async function coolDown(page: Page) {
  await page.getByRole('button', { name: /^Tipp! / }).evaluate(async (button) => {
    for (let i = 0; i < 20 && !(button as HTMLButtonElement).disabled; i++) {
      button.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }))
      await new Promise((resolve) => setTimeout(resolve, 150))
    }
  })
}

test('the holder cools the potato down and throws it, and the other team gets the points when it pops', async ({
  browser,
}) => {
  test.setTimeout(150_000)
  const anna = await (await device(browser)).newPage()
  const carla = await (await device(browser)).newPage()
  const screen = await (await device(browser, TELEVISION)).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(carla, anna)
  await joinRoom(carla, 'Carla', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Carla'])
  await watchOn(screen, anna)
  await addHotPotato(anna, 1)
  await startEvening(anna)

  const row = screen.getByRole('list', { name: 'Spieler' })
  await expect(row.getByRole('listitem')).toHaveCount(2, { timeout: 15_000 })
  await expect(screen.getByText(/Die Zündschnur ist geheim/)).toBeVisible()
  const holderItem = row.getByRole('listitem', { name: /hat die Kartoffel$/ })
  await expect(holderItem).toHaveCount(1)
  const annaHolds = (await holderItem.textContent()) === 'Anna'
  const [holder, other, otherName] = annaHolds ? [anna, carla, 'Carla'] : [carla, anna, 'Anna']
  await expect(holder.getByText('Du hast die Kartoffel!')).toBeVisible()
  await expect(other.getByText(/hat sie gerade$/)).toBeVisible()
  await expect(holder.getByRole('button', { name: `An ${otherName}` })).toBeDisabled()
  await shot(screen, 'tv-hot-potato')
  await shot(holder, 'phone-hot-potato')

  await coolDown(holder)
  await expect(holder.getByRole('button', { name: 'Tipp! 8/8' })).toBeDisabled()
  await holder.getByRole('button', { name: `An ${otherName}` }).click()

  await expect(other.getByText('Du hast die Kartoffel!')).toBeVisible()
  await expect(row.getByRole('listitem', { name: `${otherName} hat die Kartoffel` })).toBeVisible()

  // The fuse is secret: between 20 and 45 seconds, the potato may jump back and forth meanwhile.
  await expect(screen.getByText(/^Geplatzt bei (Anna|Carla)! \+20 für (Rot|Blau)$/)).toBeVisible({
    timeout: 50_000,
  })
  await shot(screen, 'tv-hot-potato-pop')
  await expect(scoreboardOf(anna)).toContainText('20', { timeout: 15_000 })
})

test('a player alone throws the potato back and forth with bots', async ({ browser }) => {
  test.setTimeout(120_000)
  const anna = await phone(browser)
  await anna.goto('/spiele/hotPotato')
  await anna.getByLabel('Anzahl Bots').fill('3')
  await anna.getByRole('button', { name: 'Mit Bots starten' }).click()

  // Without a move of Anna the potato leaves her after 10 seconds; which bot gets it is chance.
  const holder = anna.getByText(/hat sie gerade$/)
  await expect(holder).toBeVisible({ timeout: 60_000 })
  const first = await holder.innerText()
  // That bot throws it on, to another bot or to Anna.
  await expect(anna.getByText(first, { exact: true })).toHaveCount(0, { timeout: 30_000 })
  await expect(holder.or(anna.getByText('Du hast die Kartoffel!'))).toBeVisible({ timeout: 30_000 })
})
