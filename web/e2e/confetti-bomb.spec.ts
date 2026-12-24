import { expect, test, type Page } from '@playwright/test'
import {
  closeOpenDevices,
  device,
  followInvitation,
  joinRoom,
  openRoom,
  openSettings,
  closeSettings,
  playersIn,
  scoreboardOf,
  startEvening,
  watchOn,
} from './lobby'

test.afterEach(closeOpenDevices)

const SHOTS = process.env.CONFETTI_BOMB_SHOTS
const PHONE = SHOTS ? { deviceScaleFactor: 2 } : {}
const TELEVISION = { viewport: { width: 1920, height: 1080 } }
const PC = { viewport: { width: 1440, height: 900 } }

async function shot(page: Page, name: string) {
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` })
}

/** Everything a device receives over its socket, as one text. */
function receivedBy(page: Page) {
  const received: string[] = []
  page.on('websocket', (socket) =>
    socket.on('framereceived', ({ payload }) => void received.push(String(payload))),
  )
  return received
}

const front = (page: Page) => page.getByTestId('bomb-front')
const manual = (page: Page) => page.getByRole('article', { name: /^Anleitung/ })

async function startBomb(anna: Page, carla: Page, screen: Page) {
  await openRoom(anna, 'Anna', 'Rot')
  await followInvitation(carla, anna)
  await joinRoom(carla, 'Carla', 'Blau')
  await expect(playersIn(anna, 'Blau')).toHaveText(['Carla'])
  await watchOn(screen, anna)
  const menu = await openSettings(anna, 'Playlist')
  await menu.getByRole('button', { name: 'Konfetti-Bombe hinzufügen' }).click()
  await expect(menu.getByRole('listitem')).toContainText(
    '4 Module · 4 Minuten · 10 Punkte je Modul',
  )
  await closeSettings(anna)
  await startEvening(anna)
  await expect(screen.getByText(/^Modul 1 von 4/)).toBeVisible({ timeout: 15_000 })
}

/** Who stands at the bomb now, and who reads. */
async function roles(anna: Page, carla: Page, module: number) {
  for (const page of [anna, carla]) await kindOf(page, module)
  return (await front(anna).isVisible()) ? [anna, carla] : [carla, anna]
}

type Kind = 'Drähte' | 'Zeichen' | 'Knopf' | 'Lichtfolge'

async function kindOf(page: Page, module: number) {
  const line = page.getByText(new RegExp(`^Modul ${module} von 4: `))
  await expect(line).toBeVisible()
  return (await line.textContent())!.split(': ')[1] as Kind
}

/** Finds the wire as two players would, from the rules and the wires on their screens. */
function wireBy(rules: { when: string; then: string }[], wires: string[], serial: string) {
  const [top, bottom] = [wires[0], wires.at(-1)]
  for (const { when, then } of rules) {
    const colour = /rot|blau|gelb|grün|weiß/.exec(when)?.[0]
    const count = wires.filter((wire) => wire === colour).length
    const applies = when.startsWith('Mehr als ein')
      ? count > 1
      : when.startsWith('Genau ein')
        ? count === 1
        : when.startsWith('Kein')
          ? count === 0
          : when.includes('oberste')
            ? top === colour
            : when.includes('unterste')
              ? bottom === colour
              : when.includes('0, 2')
                ? Number(serial.at(-1)) % 2 === 0
                : when.includes('1, 3')
                  ? Number(serial.at(-1)) % 2 === 1
                  : true
    if (!applies) continue
    return {
      'Nimm den obersten Draht.': 0,
      'Nimm den zweiten von oben.': 1,
      'Nimm den mittleren Draht.': 2,
      'Nimm den zweiten von unten.': 3,
      'Nimm den untersten Draht.': 4,
      'Nimm den obersten davon.': wires.indexOf(colour!),
      'Nimm genau diesen.': wires.indexOf(colour!),
      'Nimm den untersten davon.': wires.lastIndexOf(colour!),
    }[then]!
  }
  throw new Error('No rule applies')
}

async function solve(kind: Kind, operator: Page, reader: Page) {
  const entries = manual(reader).getByRole('listitem')
  switch (kind) {
    case 'Drähte': {
      const rules = await entries.evaluateAll((items) =>
        items.map((item) => {
          const when = item.querySelector('span span')!.textContent
          const text = item.lastElementChild!.textContent
          return { when, then: text.slice(when.length) }
        }),
      )
      const names = await front(operator)
        .getByRole('button')
        .evaluateAll((wires) => wires.map((wire) => wire.getAttribute('aria-label')!))
      const wires = names.map((name) => name.split(': ')[1]!.toLowerCase())
      const serial = (await front(operator)
        .getByText(/^Nummer/)
        .textContent())!
      const wire = wireBy(rules, wires, serial)
      await front(operator).getByRole('button').nth(wire).click()
      await operator.getByRole('button', { name: /durchschneiden$/ }).click()
      return
    }
    case 'Zeichen': {
      const numbers = new Map(
        await entries.evaluateAll((items) =>
          items.map(
            (item) =>
              [
                item.querySelector('svg')!.getAttribute('aria-label')!,
                Number(item.textContent),
              ] as const,
          ),
        ),
      )
      const signs = await front(operator)
        .getByRole('img')
        .evaluateAll((images) => images.map((image) => image.getAttribute('aria-label')!))
      for (const sign of signs.sort((a, b) => numbers.get(a)! - numbers.get(b)!)) {
        await front(operator).getByRole('button', { name: sign }).click()
      }
      return
    }
    case 'Knopf': {
      const button = front(operator).getByRole('button')
      const word = (await button.textContent())!
      await button.hover()
      await operator.mouse.down()
      const lamp = operator.getByTestId('bomb-lamp')
      await expect(lamp).not.toHaveText('Lampe aus')
      await shot(operator, 'phone-button')
      const colour = (await lamp.textContent())!
      const numberOf = async (text: string) =>
        Number(/\d+$/.exec((await entries.filter({ hasText: text }).textContent())!)![0])
      const digit = (await numberOf(colour)) + (await numberOf(`„${word}“`))
      await operator.waitForTimeout(1_100)
      // A look in every frame: the digit stands for one second only.
      await operator.waitForFunction(
        (wanted) =>
          document.querySelector('[data-testid=bomb-clock]')?.textContent.endsWith(wanted),
        String(digit),
        { timeout: 15_000 },
      )
      await operator.mouse.up()
      return
    }
    case 'Lichtfolge': {
      for (let place = 1; place <= 5; place++) {
        const seen = await operator.waitForFunction(
          (caption) => {
            const light = document.querySelector('[data-testid=blinking-light]')
            return light?.nextElementSibling?.textContent === caption && light.textContent
          },
          `Licht ${place} von 5`,
          { timeout: 15_000 },
        )
        const colour = await seen.jsonValue()
        if (place === 2) await shot(operator, 'phone-lights')
        const rules = manual(reader).getByRole('region', {
          name: place % 2 === 1 ? 'Stelle 1, 3 und 5' : 'Stelle 2 und 4',
        })
        const rule = rules.getByRole('listitem').filter({ hasText: `${colour} →` })
        const press = (await rule.textContent())!.split('→ ')[1]!
        await front(operator).getByRole('button', { name: press }).click()
      }
    }
  }
}

test('two players defuse the bomb by telling each other what they see', async ({ browser }) => {
  test.setTimeout(180_000)
  const anna = await (await device(browser, PHONE)).newPage()
  const carla = await (await device(browser, PHONE)).newPage()
  const screen = await (await device(browser, TELEVISION)).newPage()
  await startBomb(anna, carla, screen)

  for (let module = 1; module <= 4; module++) {
    const kind = await kindOf(screen, module)
    const [operator, reader] = (await roles(anna, carla, module)) as [Page, Page]
    await expect(manual(reader)).toBeVisible()
    await expect(manual(operator)).toHaveCount(0)
    await expect(front(reader)).toHaveCount(0)
    await expect(screen.getByTestId('bomb-front')).toHaveCount(0)
    const name = { Drähte: 'wires', Zeichen: 'symbols', Knopf: 'button', Lichtfolge: 'lights' }[
      kind
    ]
    if (kind !== 'Knopf' && kind !== 'Lichtfolge') await shot(operator, `phone-${name}`)
    await shot(reader, `phone-manual-${name}`)
    if (module === 3) await shot(screen, 'tv-defusing')

    await solve(kind, operator, reader)

    if (module < 4) {
      await expect(
        screen.getByText(`${module} ${module === 1 ? 'Modul' : 'Module'} entschärft`, {
          exact: true,
        }),
      ).toBeVisible()
    }
  }

  await expect(screen.getByText('Entschärft!')).toBeVisible()
  await expect(anna.getByText('+40 für beide Teams')).toBeVisible()
  await shot(screen, 'tv-defused')
  await shot(anna, 'phone-review')
  await expect(scoreboardOf(anna)).toContainText('40', { timeout: 30_000 })
})

async function makeFault(kind: Kind, operator: Page, reader: Page, attempt: number) {
  const buttons = front(operator).getByRole('button')
  switch (kind) {
    case 'Drähte':
      await buttons.nth(attempt).click()
      await operator.getByRole('button', { name: /durchschneiden$/ }).click()
      return
    case 'Zeichen': {
      const numbers = new Map(
        await manual(reader)
          .getByRole('listitem')
          .evaluateAll((items) =>
            items.map(
              (item) =>
                [
                  item.querySelector('svg')!.getAttribute('aria-label')!,
                  Number(item.textContent),
                ] as const,
            ),
          ),
      )
      const signs = await front(operator)
        .getByRole('img')
        .evaluateAll((images) => images.map((image) => image.getAttribute('aria-label')!))
      const last = signs.sort((a, b) => numbers.get(b)! - numbers.get(a)!)[0]!
      await front(operator).getByRole('button', { name: last }).click()
      return
    }
    case 'Knopf':
      await buttons.hover()
      await operator.mouse.down()
      await operator.waitForTimeout(1_200 + attempt * 300)
      await operator.mouse.up()
      return
    case 'Lichtfolge':
      await buttons.nth(attempt).click()
  }
}

test('nobody but the player at the bomb gets the front, and the third fault makes it rain confetti', async ({
  browser,
}) => {
  test.setTimeout(120_000)
  const anna = await (await device(browser, PC)).newPage()
  const carla = await (await device(browser, PC)).newPage()
  const screen = await (await device(browser, TELEVISION)).newPage()
  const received = receivedBy(screen)
  await startBomb(anna, carla, screen)

  const kind = await kindOf(screen, 1)
  const [operator, reader] = (await roles(anna, carla, 1)) as [Page, Page]
  await shot(operator, 'pc-front')
  await shot(reader, 'pc-manual')
  // A lucky guess may solve a module, so guess on until the bomb goes off.
  let current = kind
  let [atBomb, reading] = [operator, reader]
  const beforeTheBang = () => received.filter((each) => each.includes('"phase":"defusing"'))
  for (let attempt = 0; attempt < 12; attempt++) {
    await makeFault(current, atBomb, reading, attempt % 4)
    await screen.waitForTimeout(500)
    if (await screen.getByText('Konfetti!').isVisible()) break
    const module = Number(/\d/.exec((await screen.getByText(/^Modul \d von 4/).textContent())!)![0])
    current = await kindOf(screen, module)
    ;[atBomb, reading] = (await roles(anna, carla, module)) as [Page, Page]
  }

  await expect(screen.getByText('Konfetti!')).toBeVisible()
  await expect(screen.getByTestId('confetti-rain')).toBeVisible()
  await screen.waitForTimeout(1_500)
  await shot(screen, 'tv-confetti')
  await expect(screen.getByTestId('bomb-front')).toBeVisible()
  await expect(manual(screen)).toBeVisible()
  await expect(front(reader)).toBeVisible()
  await shot(reader, 'pc-review')
  expect(beforeTheBang().length).toBeGreaterThan(0)
  for (const view of beforeTheBang()) {
    expect(view).toContain('"front":null')
    expect(view).toContain('"pages":[]')
    expect(view).toContain('"review":null')
  }
})
