// Draws the lobby proposal over the real lobby of the running app (scripts/lokal-starten.sh).
// Usage from the repository root: node docs/ui-vorschlaege/lobby-layout/mockup.cjs <output folder>
const path = require('path')
const { chromium } = (() => {
  try {
    return require(path.join(__dirname, '../../../web/node_modules/playwright'))
  } catch {
    return require('playwright')
  }
})()

const OUT = process.argv[2] || '/tmp/lobby'
const BASE = 'http://localhost:5173'
const GAMES = ['Umfragebrett', 'Mehrheit gewinnt', 'Schätzduell', 'Tabu', 'Wer bin ich?']

const LAYOUT = `
main.proposal{max-width:none!important;height:100dvh;min-height:0!important;padding:1.25rem 0 0!important;gap:0!important;
  display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr) minmax(0,1fr)!important;grid-template-rows:auto minmax(0,1fr) auto!important;align-content:stretch!important}
.proposal>.p-logo{grid-area:1/2!important;justify-self:center!important}
.proposal>.p-account{grid-area:1/3!important;justify-self:end!important;align-self:start!important;margin-right:2rem}
.proposal>.p-left,.proposal>.p-right{display:block!important;align-self:end!important;padding:0 2rem 2.5rem}
.proposal>.p-left{grid-area:2/1!important}.proposal>.p-right{grid-area:2/3!important}
.proposal>.p-list{grid-area:2/2!important;display:flex!important;flex-direction:column;justify-content:center;min-height:0;padding:1rem 0 1.5rem}
.proposal>.p-list>section{max-height:100%;overflow:auto}
.proposal>.p-list li{flex-wrap:nowrap!important}
.p-bar{grid-area:3/1/4/4;display:flex;align-items:center;justify-content:space-between;gap:2rem;padding:.9rem 2rem;background:var(--card);border-top:3px solid var(--border)}
.p-buttons{display:flex;gap:.9rem;align-items:stretch}
.p-buttons button{height:3rem!important;width:auto!important;margin:0!important;white-space:nowrap!important}
.p-invite{display:flex;align-items:center;gap:1.25rem;text-align:right}
.p-invite p{margin:0;font-size:1rem;white-space:nowrap}
.p-invite .show-number{font-size:3.25rem;line-height:1;letter-spacing:.1em}
`

function rearrange() {
  const main = document.querySelector('main')
  const button = (text) =>
    [...main.querySelectorAll('button')].find((b) => b.textContent.trim().startsWith(text))
  const child = (el) => {
    while (el.parentElement !== main) el = el.parentElement
    return el
  }
  const code = main.querySelector('dl .show-number')
  const invite = child(code)
  const link = main.querySelectorAll('dl dd')[1].textContent
  const red = child(main.querySelector('[data-team="RED"]'))
  const blue = child(main.querySelector('[data-team="BLUE"]'))
  const list = child(main.querySelector('section[aria-label="Playlist"]'))
  const actions = child(button('Raum verlassen'))
  const account = button('Konto') && child(button('Konto'))
  const logo = [...main.children].find(
    (c) => ![invite, red, blue, list, actions, account].includes(c),
  )
  red.classList.add('p-left')
  blue.classList.add('p-right')
  list.classList.add('p-list')
  logo.classList.add('p-logo')
  account?.classList.add('p-account')
  const bar = document.createElement('div')
  bar.className = 'p-bar'
  const buttons = document.createElement('div')
  buttons.className = 'p-buttons'
  for (const text of ['Abend starten', 'Einstellungen', 'Zu ', 'Raum verlassen']) {
    const found = button(text)
    if (found) buttons.append(found)
  }
  const box = document.createElement('div')
  box.className = 'p-invite'
  const words = document.createElement('div')
  for (const [text, style] of [
    ['Mitspieler einladen', 'text-muted-foreground'],
    [link, ''],
  ]) {
    const p = document.createElement('p')
    p.textContent = text
    p.className = style
    words.append(p)
  }
  box.append(words, code)
  bar.append(buttons, box)
  main.append(bar)
  invite.style.display = 'none'
  actions.style.display = 'none'
  main.classList.add('proposal')
}

;(async () => {
  const browser = await chromium.launch()
  setTimeout(() => process.exit(2), 60_000).unref()
  const open = async (width, height, scale = 2) =>
    (
      await browser.newContext({
        baseURL: BASE,
        viewport: { width, height },
        deviceScaleFactor: scale,
      })
    )
      .newPage()
      .then((page) => (page.setDefaultTimeout(8000), page))
  const anna = await open(1600, 900)
  await anna.goto('/')
  await anna.getByLabel('Spitzname').fill('Anna')
  await anna.getByRole('radio', { name: 'Rot' }).check()
  await anna.getByRole('button', { name: 'Raum eröffnen' }).click()
  await anna.getByRole('button', { name: 'Raum verlassen' }).waitFor()
  const link = await anna.locator('dt:text-is("Einladungslink") + dd').textContent()
  const guests = []
  for (const [name, team, size] of [
    ['Ben', 'Rot', [900, 700, 1]],
    ['Carla', 'Blau', [1366, 768]],
    ['Dennis', 'Blau', [900, 700, 1]],
  ]) {
    const page = await open(...size)
    await page.goto(link)
    await page.getByLabel('Spitzname').fill(name)
    await page.getByRole('radio', { name: team }).check()
    await page.getByRole('button', { name: 'Beitreten' }).click()
    await page.getByRole('button', { name: 'Raum verlassen' }).waitFor()
    guests.push(page)
  }
  await anna.getByRole('button', { name: 'Einstellungen' }).click()
  const menu = anna.getByRole('dialog', { name: 'Spielleitung' })
  await menu.getByRole('tab', { name: 'Playlist', exact: true }).click()
  for (const game of GAMES) {
    await menu.getByRole('button', { name: `${game} hinzufügen` }).click()
    await anna.waitForTimeout(300)
  }
  await menu.getByRole('button', { name: 'Schließen', exact: true }).click()
  await anna.waitForTimeout(1000)
  await anna.screenshot({ path: `${OUT}/pc-lobby-today.png` })
  for (const [page, name] of [
    [anna, 'pc-lobby-proposal'],
    [guests[1], 'laptop-lobby-proposal-player'],
  ]) {
    await page.addStyleTag({ content: LAYOUT })
    await page.evaluate(rearrange)
    await page.waitForTimeout(500)
    await page.screenshot({ path: `${OUT}/${name}.png` })
  }
  await browser.close()
})().catch((error) => {
  console.error(error)
  process.exit(1)
})
