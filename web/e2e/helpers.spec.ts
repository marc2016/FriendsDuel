import { expect, test, type Browser, type Page } from '@playwright/test'
import {
  cutTextsUnderFigures,
  expectTextContrastOfAtLeast4_5,
  overlappingPiecesOn,
  textsCutShort,
  textsSmallerThan,
} from './helpers'
import {
  addTestRound,
  boardRevealPlayed,
  closeOpenDevices,
  device,
  followInvitation,
  joinRoom,
  openRoom,
  phone,
  playersIn,
  roundStartBandOf,
  roundStartBandPlayed,
  startRoundAndWatchBand,
  watchOn,
  startEvening,
} from './lobby'

test.afterEach(closeOpenDevices)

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

async function eveningOnPhoneAndTelevision(browser: Browser, rounds: number) {
  const anna = await phone(browser)
  const ben = await phone(browser)
  const television = await (
    await device(browser, { viewport: { width: 1920, height: 1080 } })
  ).newPage()
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(ben, anna)
  await joinRoom(ben, 'Ben', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Ben'])
  await watchOn(television, anna)
  for (let round = 1; round <= rounds; round++) {
    await addTestRound(anna, 30)
  }
  return { anna, ben, television }
}

test('waiting for the round start band lasts until it has come and gone on the phones and the television', async ({
  browser,
}) => {
  const { anna, ben, television } = await eveningOnPhoneAndTelevision(browser, 1)

  await startRoundAndWatchBand(
    () => startEvening(anna),
    { number: 1, count: 1 },
    { Anna: anna, Ben: ben, Fernseher: television },
  )

  for (const page of [anna, ben, television]) {
    expect(await roundStartBandOf(page).count()).toBe(0)
  }
  await expectTextContrastOfAtLeast4_5(anna)
})

test('waiting for the round start band of another round fails and names the device', async ({
  browser,
}) => {
  const { anna, television } = await eveningOnPhoneAndTelevision(browser, 2)
  await Promise.all([
    expect(roundStartBandOf(television)).toContainText('RUNDE 1 von 2', { timeout: 30_000 }),
    startEvening(anna),
  ])

  await expect(
    roundStartBandPlayed({ number: 2, count: 2 }, { Fernseher: television, Anna: anna }),
  ).rejects.toThrow(/Startband „RUNDE 2 von 2“ ist auf (Fernseher|Anna) nicht erschienen/)
})

test('the contrast check reports a round start band that is still shown instead of its contrast', async ({
  browser,
}) => {
  const { anna } = await eveningOnPhoneAndTelevision(browser, 1)
  // The check looks as soon as the band stands, which is for two seconds only.
  const checkOnceTheBandStands = async () => {
    await expect(roundStartBandOf(anna)).toContainText('RUNDE 1 von 1', { timeout: 30_000 })
    await expectTextContrastOfAtLeast4_5(anna)
  }

  await Promise.all([
    expect(checkOnceTheBandStands()).rejects.toThrow(
      'Startband der Runde ist noch sichtbar; vorher auf das Ende des Startbands warten',
    ),
    startEvening(anna),
  ])
})

// A studio board as the television draws it, with slot 1 found; the flip of the show moment comes
// only after the found answer is shown, as on the real board.
const STUDIO_BOARD_WITH_A_LATE_FLIP = `
  <style>
    @keyframes flip-in { from { transform: rotateX(-90deg) } to { transform: none } }
    @keyframes points-in { from { opacity: 0 } to { opacity: 1 } }
    .flipping { animation: flip-in 400ms both }
    .flipping .slot-points { animation: points-in 300ms 200ms both }
  </style>
  <ol class="studio-board">
    <li><span class="slot-number">1</span><span>Hund</span><span class="slot-points">30</span></li>
    <li><span class="slot-number">2</span></li>
  </ol>
`

function flipSlotLater(page: Page, position: number, delayMillis: number) {
  return page.evaluate(
    ([position, delayMillis]) =>
      setTimeout(() => {
        document.querySelectorAll('.studio-board > li')[position - 1].classList.add('flipping')
      }, delayMillis),
    [position, delayMillis],
  )
}

test('waiting for the flip of a found answer lasts until the flip that follows the result has ended on the television', async ({
  page,
}) => {
  await page.setContent(STUDIO_BOARD_WITH_A_LATE_FLIP)
  await flipSlotLater(page, 1, 300)

  await boardRevealPlayed(1, { Fernseher: page })

  const animations = await page.evaluate(() =>
    document
      .querySelector('.studio-board > li')!
      .getAnimations({ subtree: true })
      .map((animation) => [(animation as CSSAnimation).animationName, animation.playState]),
  )
  expect(animations).toEqual([
    ['flip-in', 'finished'],
    ['points-in', 'finished'],
  ])
})

test('waiting for the flip of a found answer fails and names the device when the slot never flips', async ({
  page,
}) => {
  await page.setContent(STUDIO_BOARD_WITH_A_LATE_FLIP)
  await flipSlotLater(page, 2, 0)

  await expect(boardRevealPlayed(1, { Fernseher: page })).rejects.toThrow(
    'Platz 1 hat sich auf Fernseher nicht umgedreht',
  )
})

test('waiting for the flip of a found answer does not wait on a television without animations', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setContent(STUDIO_BOARD_WITH_A_LATE_FLIP)

  await boardRevealPlayed(1, { Fernseher: page })
})
