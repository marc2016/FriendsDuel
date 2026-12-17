import { expect, test } from '@playwright/test'
import {
  expectTextContrastOfAtLeast4_5,
  overlappingPiecesOn,
  textsCutShort,
  textsSmallerThan,
} from './helpers'

test('the contrast check asks 4.5 to 1 of large digits too', async ({ page }) => {
  await page.setContent(
    '<main style="background:#fff"><p style="color:#8a8a8a;font:bold 96px sans-serif">42</p><p style="color:#000">Punkte</p></main>',
  )

  await expect(expectTextContrastOfAtLeast4_5(page)).rejects.toThrow(/insufficient color contrast/)
})

test('the overlap check names texts and controls that cover each other, but not nested ones, decorative overlays or texts for screen readers', async ({
  page,
}) => {
  await page.setContent(`
    <style>.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%) }</style>
    <main style="position: relative; font: 20px/1 sans-serif">
      <p style="margin: 0">Topf</p>
      <button style="position: absolute; top: 0; left: 10px">Weiter</button>
      <p style="margin: 40px 0 0"><span>Rot</span> <strong>30</strong></p>
      <span class="sr-only" style="top: 40px">Punkte</span>
      <div aria-hidden="true" style="position: absolute; inset: 0; pointer-events: none">X</div>
    </main>
  `)

  expect(await overlappingPiecesOn(page)).toEqual(['„Topf“ / „Weiter“', '„Topf“ / BUTTON Weiter'])
})

test('the size check names visible texts below the given size, but not texts for screen readers or hidden ones', async ({
  page,
}) => {
  await page.setContent(`
    <style>.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%) }</style>
    <main>
      <p style="font-size: 12px">Topf</p>
      <p style="font-size: 16px">Strikes</p>
      <p style="font-size: 10px" class="sr-only">Punkte</p>
      <p style="font-size: 10px; visibility: hidden">Frage</p>
    </main>
  `)

  expect(await textsSmallerThan(page.locator('main'), 16)).toEqual(['„Topf“ 12.0 px'])
})

test('the cut check names texts cut short with an ellipsis on one line or after some lines, but not texts that fit, even with letters reaching beyond their line', async ({
  page,
}) => {
  await page.setContent(`
    <main style="font: 20px/1.2 sans-serif">
      <p style="width: 60px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis">Am Zug: Anna</p>
      <p style="width: 60px; overflow: hidden; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2">Eine lange Frage über drei Zeilen</p>
      <p style="width: 400px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis">Am Zug: Ben</p>
      <p style="width: 200px; line-height: 0.8; overflow: hidden; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2">Nebelhafen</p>
    </main>
  `)

  expect(await textsCutShort(page.locator('main'))).toEqual([
    '„Am Zug: Anna“',
    '„Eine lange Frage über drei Zeilen“',
  ])
})
