import { expect, test, type Page } from '@playwright/test'
import {
  chooseLook,
  closeOpenDevices,
  device,
  followInvitation,
  joinRoom,
  openRoom,
  phone,
} from './lobby'

test.afterEach(closeOpenDevices)

function filterOver(page: Page) {
  return page.evaluate(() => getComputedStyle(document.body, '::after').content !== 'none')
}

test('the CRT filter lies over Pixel, lets clicks through and stays off after a reload once switched off', async ({
  page,
}) => {
  await page.goto('/')
  expect(await filterOver(page)).toBe(true)

  await page.getByRole('checkbox', { name: 'CRT-Filter' }).click()
  expect(await filterOver(page)).toBe(false)
  await page.reload()
  await expect(page.getByRole('checkbox', { name: 'CRT-Filter' })).not.toBeChecked()
  expect(await filterOver(page)).toBe(false)
})

test('a player switches the filter off for the own device only, the television has a switch of its own, and Trickfilm shows no filter', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const ben = await phone(browser)
  const screen = await (
    await device(browser, { viewport: { width: 1920, height: 1080 } })
  ).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await followInvitation(screen, anna)
  await screen.getByRole('button', { name: 'Zuschauen' }).click()
  await expect(screen.getByRole('main', { name: 'Zuschaueransicht' })).toBeVisible()

  await ben.getByRole('button', { name: 'Konto' }).click()
  await ben.getByRole('checkbox', { name: 'CRT-Filter' }).click()

  expect(await filterOver(ben)).toBe(false)
  expect(await filterOver(anna)).toBe(true)
  expect(await filterOver(screen)).toBe(true)

  await screen.getByRole('button', { name: 'CRT-Filter ausschalten' }).click()
  expect(await filterOver(screen)).toBe(false)
  await screen.getByRole('button', { name: 'CRT-Filter einschalten' }).click()
  expect(await filterOver(screen)).toBe(true)

  await chooseLook(anna, 'Trickfilm')
  await expect(screen.locator('html')).toHaveAttribute('data-look', 'animated')
  expect(await filterOver(anna)).toBe(false)
  expect(await filterOver(screen)).toBe(false)
  await expect(screen.getByRole('button', { name: /CRT-Filter/ })).toHaveCount(0)
})

// axe reads the colours of the page and does not see the filter, so this measures the drawn pixels:
// flat fields in the colours of text and ground, in the middle and in the darkest corner.
test('text keeps a contrast of 4.5 to 1 under the filter, also in the corners', async ({
  page,
}) => {
  await page.goto('/')
  const pairs = [
    ['--foreground', '--background'],
    ['--muted-foreground', '--card'],
    ['--muted-foreground', '--muted'],
    ['--primary-foreground', '--primary'],
    ['--secondary-foreground', '--secondary'],
    ['--gold', '--card'],
  ]
  for (const place of ['left:150px;top:300px', 'left:12px;top:12px']) {
    for (const [text, ground] of pairs) {
      const contrast = await contrastOfFields(page, place, text, ground)
      expect(contrast, `${text} on ${ground} at ${place}`).toBeGreaterThanOrEqual(4.5)
    }
  }
})

const FIELD = 36

async function contrastOfFields(page: Page, place: string, ...colours: string[]) {
  const brightness: number[] = []
  for (const colour of colours) {
    await page.evaluate(
      ([style]) => {
        document.getElementById('field')?.remove()
        const field = document.createElement('div')
        field.id = 'field'
        field.style.cssText = style
        document.body.append(field)
      },
      [
        `position:fixed;z-index:90;${place};width:${FIELD}px;height:${FIELD}px;background:var(${colour})`,
      ],
    )
    const picture = (await page.locator('#field').screenshot()).toString('base64')
    brightness.push(await page.evaluate(meanLuminance, picture))
  }
  const [darker, lighter] = brightness.sort((a, b) => a - b)
  return (lighter + 0.05) / (darker + 0.05)
}

async function meanLuminance(picture: string) {
  const image = new Image()
  image.src = `data:image/png;base64,${picture}`
  await image.decode()
  const canvas = new OffscreenCanvas(image.width, image.height)
  const context = canvas.getContext('2d')!
  context.drawImage(image, 0, 0)
  const { data } = context.getImageData(0, 0, image.width, image.height)
  const linear = (value: number) =>
    value <= 0.04045 * 255 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4
  let sum = 0
  for (let at = 0; at < data.length; at += 4) {
    sum += 0.2126 * linear(data[at]) + 0.7152 * linear(data[at + 1]) + 0.0722 * linear(data[at + 2])
  }
  return sum / (data.length / 4)
}
