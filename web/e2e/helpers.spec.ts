import { expect, test } from '@playwright/test'
import {
  cutTextsUnderFigures,
  expectTextContrastOfAtLeast4_5,
  overlappingPiecesOn,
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

test('the check for cut texts below figures names texts cut with an ellipsis, clamped to their lines or sticking out of their seat, but not whole ones or texts for screen readers', async ({
  page,
}) => {
  await page.setContent(`
    <style>.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%) }</style>
    <section aria-label="Team Rot" style="font: 12px/1 sans-serif">
      <ul style="display: flex; list-style: none; padding: 0">
        <li style="width: 40px">
          <span style="display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis">Raum-Admin</span>
          <span style="display: block">Du</span>
          <span class="sr-only">Abwesend</span>
        </li>
        <li style="width: 40px">
          <span style="display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; overflow-wrap: anywhere">Maximilian-Alexander</span>
        </li>
        <li style="width: 40px">
          <span style="display: inline-block; white-space: nowrap">Annabell-Sophie</span>
        </li>
      </ul>
    </section>
  `)

  expect(await cutTextsUnderFigures(page)).toEqual([
    '„Raum-Admin“',
    '„Maximilian-Alexander“',
    '„Annabell-Sophie“',
  ])
})
