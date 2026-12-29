import { expect, test, type Page } from '@playwright/test'
import { expectNoHorizontalScrolling, expectTextContrastOfAtLeast4_5 } from './helpers'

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

test.describe('in Trickfilm', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('friendsduel.look', 'animated'))
  })

  const running = (page: Page) =>
    page
      .getByTestId('soft-skyline')
      .evaluate((city) => city.getAnimations({ subtree: true }).length)
  /** How many units of the city the window shows, from the picture that covers all of it. */
  const unitsAcross = async (page: Page) =>
    Number(
      (
        await page.getByTestId('soft-skyline').locator('svg').first().getAttribute('viewBox')
      )?.split(' ')[2],
    )

  test('the same city stands behind the start page and moves', async ({ page }) => {
    await page.goto('/')

    await expect(page.getByTestId('look-backdrop')).toHaveAttribute('data-scene', 'skyline')
    await expect.poll(() => running(page)).toBeGreaterThan(5)
    await expectNoHorizontalScrolling(page)
    await expectTextContrastOfAtLeast4_5(page)
  })

  test('the city stands still for whoever prefers less motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')

    await expect(page.getByTestId('soft-skyline')).toBeVisible()
    expect(await running(page)).toBe(0)
  })

  test('the city fills the window again after it was turned', async ({ page }) => {
    await page.goto('/')
    // 900 units fill the height, and the width grows in steps of 40.
    await expect.poll(() => unitsAcross(page)).toBe(520)

    await page.setViewportSize({ width: 640, height: 360 })
    await expect.poll(() => unitsAcross(page)).toBe(1600)
  })
})
