import AxeBuilder from '@axe-core/playwright'
import axe from 'axe-core'
import { expect, type Locator, type Page, type WebSocketRoute } from '@playwright/test'
import { roundStartBandOf } from './lobby'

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

// axe lets large text pass at 3 to 1; the show asks 4.5 to 1 of every text, big digits included.
const AXE_WITH_LARGE_TEXT_AS_STRICT_AS_ANY = `${axe.source};axe.configure(${JSON.stringify({
  checks: [
    {
      id: 'color-contrast',
      options: { contrastRatio: { normal: { expected: 4.5 }, large: { expected: 4.5 } } },
    },
  ],
})})`

export async function expectTextContrastOfAtLeast4_5(page: Page, ...excluded: string[]) {
  expect(
    await roundStartBandOf(page).count(),
    'Startband der Runde ist noch sichtbar; vorher auf das Ende des Startbands warten',
  ).toBe(0)
  // While points are celebrated, light and confetti lie over them for about two seconds.
  await expect(
    page.locator('.scored-glow, .scored-confetti').filter({ visible: true }),
  ).toHaveCount(0)
  const audit = await excluded
    .reduce(
      (builder, selector) => builder.exclude(selector),
      new AxeBuilder({ page, axeSource: AXE_WITH_LARGE_TEXT_AS_STRICT_AS_ANY }),
    )
    .withRules(['color-contrast'])
    .analyze()
  expect(audit.violations).toEqual([])
  expect(audit.incomplete).toEqual([])
  expect(audit.passes.flatMap((rule) => rule.nodes)).not.toHaveLength(0)
}

// The computed font-family only names the wish list; the browser reports which face it drew.
export async function renderedFontsOf(locator: Locator) {
  await locator.evaluate(() => document.fonts.ready)
  const session = await locator.page().context().newCDPSession(locator.page())
  await session.send('DOM.enable')
  await session.send('CSS.enable')
  const { root } = await session.send('DOM.getDocument', { depth: -1 })
  const marker = `rendered-font-${Math.random().toString(36).slice(2)}`
  await locator.evaluate((element, attribute) => element.setAttribute(attribute, ''), marker)
  const { nodeId } = await session.send('DOM.querySelector', {
    nodeId: root.nodeId,
    selector: `[${marker}]`,
  })
  const { fonts } = await session.send('CSS.getPlatformFontsForNode', { nodeId })
  await locator.evaluate((element, attribute) => element.removeAttribute(attribute), marker)
  await session.detach()
  return fonts.map((font) => font.familyName)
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

// axe cannot measure text while it fades or pops in; looping motion such as a bobbing figure stays.
export async function settled(page: Page) {
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .every(
        (animation) =>
          animation.playState !== 'running' ||
          animation.effect?.getComputedTiming().iterations === Infinity,
      ),
  )
}

// Texts line by line, as high as their line, since the show typeface draws far less than its
// glyph boxes claim. Controls, figures and podium desks; momentary overlays of show moments and
// the decoration of the stage are hidden from screen readers and let every touch through.
export function overlappingPiecesOn(page: Page) {
  return page.evaluate(() => {
    const decorative = (element: Element) => {
      for (let node: Element | null = element; node; node = node.parentElement) {
        const style = getComputedStyle(node)
        if (
          node.matches('[aria-hidden]:not([aria-hidden="false"])') &&
          style.pointerEvents === 'none' &&
          (style.position === 'absolute' || style.position === 'fixed')
        ) {
          return true
        }
      }
      return false
    }
    const forScreenReadersOnly = (element: Element) => element.closest('.sr-only') !== null
    const shown = (element: Element) =>
      element.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
      !decorative(element) &&
      !forScreenReadersOnly(element)
    const pieces: { owner: Element; name: string; box: DOMRect }[] = []
    const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    while (texts.nextNode()) {
      const text = texts.currentNode
      const owner = text.parentElement!
      if (!text.textContent!.trim() || !shown(owner)) {
        continue
      }
      const range = document.createRange()
      range.selectNodeContents(text)
      // The computed line height is the one before a CSS zoom, the boxes are measured after it.
      const lineHeight = parseFloat(getComputedStyle(owner).lineHeight) * owner.currentCSSZoom
      for (const glyphs of range.getClientRects()) {
        const height = Number.isNaN(lineHeight) ? glyphs.height : lineHeight
        const top = glyphs.top + (glyphs.height - height) / 2
        const box = new DOMRect(glyphs.left, top, glyphs.width, height)
        pieces.push({ owner, name: `„${text.textContent!.trim()}“`, box })
      }
    }
    for (const element of document.querySelectorAll(
      'button, input, select, textarea, img, [role="img"], [role="progressbar"], .podium-desk',
    )) {
      if (shown(element)) {
        const name = element.getAttribute('aria-label') ?? element.textContent!.trim()
        const { left, top, width, height } = element.getBoundingClientRect()
        // A figure at a desk of the studio stands behind it: its legs are hidden, not in the way.
        const desk = element
          .closest('[data-size="desk"] li')
          ?.querySelector('.podium-seat-front')
          ?.getBoundingClientRect()
        pieces.push({
          owner: element,
          name: `${element.tagName} ${name}`,
          box: new DOMRect(left, top, width, desk ? Math.min(height, desk.top - top) : height),
        })
      }
    }
    const TOLERANCE = 1
    const overlapping: string[] = []
    pieces.forEach((one, index) => {
      for (const other of pieces.slice(index + 1)) {
        if (one.owner.contains(other.owner) || other.owner.contains(one.owner)) {
          continue
        }
        const across =
          Math.min(one.box.right, other.box.right) - Math.max(one.box.left, other.box.left)
        const down =
          Math.min(one.box.bottom, other.box.bottom) - Math.max(one.box.top, other.box.top)
        if (across > TOLERANCE && down > TOLERANCE) {
          overlapping.push(`${one.name} / ${other.name}`)
        }
      }
    })
    return overlapping
  })
}

// Texts as they stand on the screen with the size the browser computed for them, in CSS pixels.
// Texts hidden from view or there for screen readers only are not counted.
export function textsSmallerThan(area: Locator, pixels: number) {
  return area.evaluate((element, smallest) => {
    const small: string[] = []
    const texts = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
    while (texts.nextNode()) {
      const text = texts.currentNode.textContent!.trim()
      const owner = texts.currentNode.parentElement!
      if (
        !text ||
        owner.closest('.sr-only') ||
        !owner.checkVisibility({ opacityProperty: true, visibilityProperty: true })
      ) {
        continue
      }
      const size = parseFloat(getComputedStyle(owner).fontSize)
      if (size < smallest) {
        small.push(`„${text}“ ${size.toFixed(1)} px`)
      }
    }
    return small
  }, pixels)
}

// Texts the browser cuts short with "…", on one line or after a number of lines. A clamped text
// counts as cut once at least half a line more is hidden: some fonts, such as Saira Condensed,
// reach a little beyond their line, which is no line left out.
export function textsCutShort(area: Locator) {
  return area.evaluate((element) =>
    [element, ...element.querySelectorAll('*')]
      .filter((piece) => {
        const style = getComputedStyle(piece)
        const line = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.2
        const cutOnOneLine =
          style.textOverflow === 'ellipsis' && piece.scrollWidth > piece.clientWidth
        const cutAfterLines =
          style.webkitLineClamp !== 'none' && piece.scrollHeight - piece.clientHeight >= line / 2
        return piece.checkVisibility() && (cutOnOneLine || cutAfterLines)
      })
      .map((piece) => `„${piece.textContent!.trim()}“`),
  )
}

// Nicknames and badges below the figures of every podium that a seat cuts short: with "…" at the
// end of a line or of the last allowed line, or sticking out of the seat.
export function cutTextsUnderFigures(page: Page) {
  return page.evaluate(() => {
    const TOLERANCE = 1
    const cut: string[] = []
    for (const seat of document.querySelectorAll('section[aria-label^="Team "] li')) {
      const bounds = seat.getBoundingClientRect()
      const texts = document.createTreeWalker(seat, NodeFilter.SHOW_TEXT)
      while (texts.nextNode()) {
        const owner = texts.currentNode.parentElement!
        const box = owner.getBoundingClientRect()
        const forScreenReadersOnly = box.width <= 1 && box.height <= 1
        if (
          !texts.currentNode.textContent!.trim() ||
          forScreenReadersOnly ||
          !owner.checkVisibility({ visibilityProperty: true })
        ) {
          continue
        }
        const style = getComputedStyle(owner)
        if (
          (style.textOverflow === 'ellipsis' && owner.scrollWidth > owner.clientWidth) ||
          (style.webkitLineClamp !== 'none' && owner.scrollHeight > owner.clientHeight) ||
          box.left < bounds.left - TOLERANCE ||
          box.right > bounds.right + TOLERANCE
        ) {
          cut.push(`„${owner.textContent!.trim()}“`)
        }
      }
    }
    return cut
  })
}
