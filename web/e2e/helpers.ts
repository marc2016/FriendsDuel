import AxeBuilder from '@axe-core/playwright'
import { expect, type Locator, type Page, type WebSocketRoute } from '@playwright/test'

export async function connectionSwitchOf(page: Page) {
  let online = true
  const established: WebSocketRoute[] = []
  await page.routeWebSocket(/\/ws$/, (toPage) => {
    if (!online) {
      void toPage.close()
      return
    }
    established.push(toPage, toPage.connectToServer())
  })
  return {
    async cut() {
      online = false
      for (const side of established.splice(0)) {
        await side.close()
      }
    },
    restore() {
      online = true
    },
  }
}

export async function expectTextContrastOfAtLeast4_5(page: Page, ...excluded: string[]) {
  const audit = await excluded
    .reduce((builder, selector) => builder.exclude(selector), new AxeBuilder({ page }))
    .withRules(['color-contrast'])
    .analyze()
  expect(audit.violations).toEqual([])
  expect(audit.incomplete).toEqual([])
  expect(audit.passes.flatMap((rule) => rule.nodes)).not.toHaveLength(0)
}

export async function expectNoHorizontalScrolling(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(overflow).toBe(0)
}

export type Box = { x: number; y: number; width: number; height: number }

export function overlap(one: Box, other: Box) {
  return (
    one.x < other.x + other.width &&
    other.x < one.x + one.width &&
    one.y < other.y + other.height &&
    other.y < one.y + one.height
  )
}

// Figures in one row of a podium carry their nicknames on one line, whether or not a figure wears
// badges such as "Raum-Admin" below its name. All seats are measured in the same frame.
export async function expectNicknamesOfARowOnOneLine(podium: Locator) {
  await expect(podium.getByRole('listitem').first()).toBeVisible()
  const rows = await podium.evaluate((element) => {
    const nicknamesByRow: Record<number, number[]> = {}
    for (const seat of element.querySelectorAll('li')) {
      const row = Math.round(seat.getBoundingClientRect().bottom)
      const nickname = seat.querySelector('[data-testid="nickname"]')!.getBoundingClientRect().top
      nicknamesByRow[row] = [...(nicknamesByRow[row] ?? []), nickname]
    }
    return Object.values(nicknamesByRow)
  })
  for (const nicknames of rows) {
    expect(Math.max(...nicknames) - Math.min(...nicknames)).toBeLessThanOrEqual(1)
  }
}
