// Zeigt Vorschläge aus hintergruende.js in der laufenden App: eröffnet je Spiel einen Raum mit
// einer Runde, startet sie und tauscht dann nur das Bühnenbild aus. Braucht Server und Oberfläche
// (scripts/lokal-starten.sh, Intro aus). Aufruf: node docs/ui-vorschlaege/spiel-hintergruende/in-der-app.cjs
const path = require('path')
const { chromium } = require('playwright')

const BASE = 'http://localhost:5173'
const OUT = path.join(__dirname, 'bilder')
const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
const TV = { viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1.25 }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function swapStage(page, game) {
  await page.addScriptTag({ path: path.join(__dirname, 'hintergruende.js') })
  await page.evaluate((game) => {
    const draw = (w, h, share) => {
      const c = document.createElement('canvas')
      c.width = w
      c.height = h
      window.paintGameStage(c.getContext('2d'), game, w, h, share)
      return c.toDataURL()
    }
    const el = document.querySelector('[data-testid="look-backdrop"]')
    el.style.setProperty('--pixel-stage-wide', `url(${draw(320, 180, 0.66)})`)
    el.style.setProperty('--pixel-stage-tall', `url(${draw(130, 282, 0.86)})`)
  }, game)
}

async function roomWith(browser, round, settle) {
  const ctx = async (o) => (await browser.newContext({ ...o, baseURL: BASE })).newPage()
  const anna = await ctx(PHONE)
  const others = [await ctx(PHONE), await ctx(PHONE), await ctx(PHONE)]
  const tv = await ctx(TV)
  await anna.goto('/')
  await anna.getByLabel('Spitzname').fill('Anna')
  await anna.getByRole('radio', { name: 'Rot' }).check()
  await anna.getByRole('button', { name: 'Raum eröffnen' }).click()
  await anna.getByRole('button', { name: 'Raum verlassen' }).waitFor()
  const link = await anna.locator('dt:text-is("Einladungslink") + dd').textContent()
  for (const [page, name, team] of [
    [others[0], 'Ben', 'Rot'],
    [others[1], 'Carla', 'Blau'],
    [others[2], 'Dennis', 'Blau'],
  ]) {
    await page.goto(link)
    await page.getByLabel('Spitzname').fill(name)
    await page.getByRole('radio', { name: team }).check()
    await page.getByRole('button', { name: 'Beitreten' }).click()
    await page.getByRole('button', { name: 'Raum verlassen' }).waitFor()
  }
  await tv.goto(link)
  await tv.getByRole('button', { name: 'Zuschauen' }).click()
  await tv.getByRole('main', { name: 'Zuschaueransicht' }).waitFor()
  await anna.getByRole('button', { name: 'Einstellungen' }).click()
  const menu = anna.getByRole('dialog', { name: 'Einstellungen' })
  await menu.getByRole('tab', { name: 'Playlist', exact: true }).click()
  await menu.getByLabel('Rundentyp').selectOption({ label: round })
  await menu.getByRole('button', { name: 'Zur Playlist hinzufügen' }).click()
  await sleep(300)
  await menu.getByRole('button', { name: 'Schließen', exact: true }).click()
  await anna.getByRole('button', { name: 'Abend starten' }).click()
  await sleep(settle)
  return { anna, others, tv }
}

;(async () => {
  const browser = await chromium.launch()
  for (const [round, game, phoneOf] of [
    ['Schätzduell', 'estimationDuel', 'anna'],
    ['Undercover', 'undercover', 'anna'],
    ['Wer bin ich?', 'whoAmI', 'anna'],
    ['Mehrheit gewinnt', 'majorityGame', 'anna'],
  ]) {
    const { anna, tv } = await roomWith(browser, round, 6000)
    const phone = phoneOf === 'anna' ? anna : anna
    for (const [page, kind] of [
      [tv, 'tv'],
      [phone, 'phone'],
    ]) {
      await page.screenshot({ path: `${OUT}/app-${kind}-${game}-vorher.png` })
      await swapStage(page, game)
      await sleep(400)
      await page.screenshot({ path: `${OUT}/app-${kind}-${game}.png` })
    }
    console.log('done', game)
  }
  await browser.close()
})()
