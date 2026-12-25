import { expect, test, type Locator, type Page } from '@playwright/test'
import jsQR from 'jsqr'
import { expectTextContrastOfAtLeast4_5 } from './helpers'
import {
  chooseLook,
  closeOpenDevices,
  invitationLink,
  joinRoom,
  openRoom,
  openSettings,
  phone,
  playersIn,
  roomCode,
  watchOn,
} from './lobby'

test.afterEach(closeOpenDevices)

function qrCodeIn(place: Page | Locator) {
  return place.getByRole('img', { name: 'QR-Code mit dem Einladungslink' })
}

/** What a camera reads from the QR code as it stands on the screen, if it can read it at all. */
async function scanned(qrCode: Locator) {
  await expect(qrCode).toBeVisible()
  const picture = (await qrCode.screenshot()).toString('base64')
  const { pixels, width, height } = await qrCode.page().evaluate(async (png) => {
    const image = new Image()
    image.src = `data:image/png;base64,${png}`
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.width
    canvas.height = image.height
    const context = canvas.getContext('2d')!
    context.drawImage(image, 0, 0)
    const { data } = context.getImageData(0, 0, image.width, image.height)
    return { pixels: Array.from(data), width: image.width, height: image.height }
  }, picture)
  return jsQR(new Uint8ClampedArray(pixels), width, height)?.data
}

for (const look of ['Pixel', 'Trickfilm'] as const) {
  test(`in the look ${look} the QR code reads as the invitation link on phone, PC and television and in the settings`, async ({
    browser,
  }) => {
    // Seven scans on two devices, up to 4K, take most of the usual 30 seconds on a slow machine.
    test.setTimeout(60_000)
    const anna = await phone(browser)
    await openRoom(anna, 'Anna', 'Rot')
    const link = (await invitationLink(anna).textContent())!
    await chooseLook(anna, look)

    await anna.getByRole('button', { name: 'QR-Code' }).click()
    expect(await scanned(qrCodeIn(anna))).toBe(link)
    await anna.setViewportSize({ width: 1280, height: 720 })
    expect(await scanned(qrCodeIn(anna.getByTestId('footer-bar')))).toBe(link)

    const screen = await phone(browser)
    await watchOn(screen, anna)
    const invitation = screen.getByRole('region', { name: 'Einladung' })
    for (const size of [
      { width: 1024, height: 768 },
      { width: 1280, height: 720 },
      { width: 1920, height: 1080 },
      { width: 3840, height: 2160 },
    ]) {
      await screen.setViewportSize(size)
      expect(await scanned(qrCodeIn(invitation))).toBe(link)
    }

    const settings = await openSettings(anna, 'Raum')
    expect(await scanned(qrCodeIn(settings))).toBe(link)
  })
}

for (const look of ['Pixel', 'Trickfilm'] as const) {
  test(`in the look ${look} the widest room code stays between the QR code and the frame of the sign on narrow phones`, async ({
    browser,
  }) => {
    const anna = await phone(browser)
    await openRoom(anna, 'Anna', 'Rot')
    await chooseLook(anna, look)

    for (const width of [320, 360, 390]) {
      await anna.setViewportSize({ width, height: 640 })
      const { left, right, free } = await roomCode(anna).evaluate((code) => {
        // Codes are drawn at random; this is the widest one possible.
        code.textContent = 'WWWWW'
        const letters = document.createRange()
        letters.selectNodeContents(code)
        const { left, right } = letters.getBoundingClientRect()
        const place = code.closest('dl')!.getBoundingClientRect()
        return { left, right, free: { left: place.left, right: place.right } }
      })
      expect(left).toBeGreaterThanOrEqual(free.left)
      expect(right).toBeLessThanOrEqual(free.right)
      await expectTextContrastOfAtLeast4_5(anna)
    }
  })
}

test('whoever scans the QR code on the television joins the room without typing its code', async ({
  browser,
}) => {
  const anna = await phone(browser)
  const screen = await phone(browser, { viewport: { width: 1920, height: 1080 } })
  const ben = await phone(browser)
  await openRoom(anna, 'Anna', 'Rot')
  await watchOn(screen, anna)

  await ben.goto((await scanned(qrCodeIn(screen)))!)
  await joinRoom(ben, 'Ben', 'Blau')

  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
})
