import { expect, test, type Page } from '@playwright/test'

function picture(page: Page) {
  return page
    .getByTestId('skyline-canvas')
    .evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL())
}

async function openStartPage(page: Page) {
  await page.goto('/')
  // The canvas takes its size from the window: art pixels of 3 px on a phone of 360 × 640.
  await expect(page.getByTestId('skyline-canvas')).toHaveAttribute('width', '120')
}

test('the city behind the start page moves', async ({ page }) => {
  await openStartPage(page)

  const before = await picture(page)
  await expect.poll(() => picture(page)).not.toBe(before)
})

test('the city stands still for whoever prefers less motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openStartPage(page)

  const before = await picture(page)
  await page.waitForTimeout(1_000)
  expect(await picture(page)).toBe(before)
})

test('the city fills the window again after it was turned', async ({ page }) => {
  await openStartPage(page)

  await page.setViewportSize({ width: 640, height: 360 })
  await expect(page.getByTestId('skyline-canvas')).toHaveAttribute('width', '214')
})
