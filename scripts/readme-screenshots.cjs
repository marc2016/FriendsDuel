// Drives one evening through the running app and takes the README screenshots.
// Needs the server (port 8080, its dev database in the container friendsduel-dev-db-1) and the
// web dev server (port 5173) running (scripts/lokal-starten.sh), with the test round switched off.
// Usage from the repository root: node scripts/readme-screenshots.cjs /tmp/shots
// Playwright is taken from web/node_modules or a global install.
const path = require('path')
const { chromium } = (() => {
  try {
    return require(path.join(__dirname, '../web/node_modules/playwright'))
  } catch {
    return require('playwright')
  }
})()
const { execFileSync } = require('child_process')
const fs = require('fs')

const BASE = 'http://localhost:5173'
const OUT = process.argv[2] || '/tmp/shots'
fs.mkdirSync(OUT, { recursive: true })

const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
const TV = { viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1.25 }

const surveys = execFileSync('docker', [
  'exec', 'friendsduel-dev-db-1', 'psql', '-U', 'friendsduel', '-d', 'friendsduel', '-Atc',
  'select content from questions',
]).toString().trim().split('\n').map((l) => JSON.parse(l))

const estimations = execFileSync('docker', [
  'exec', 'friendsduel-dev-db-1', 'psql', '-U', 'friendsduel', '-d', 'friendsduel', '-Atc',
  'select content from estimation_questions',
]).toString().trim().split('\n').map((l) => JSON.parse(l))

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
async function shot(page, name, opts = {}) {
  await sleep(opts.wait ?? 1200)
  await page.screenshot({ path: `${OUT}/${name}.png`, ...opts.shot })
  console.log('shot', name)
}

async function openSettings(page, section) {
  if (!(await page.getByRole('dialog', { name: 'Einstellungen' }).isVisible())) {
    await page.getByRole('button', { name: 'Einstellungen' }).click()
  }
  const menu = page.getByRole('dialog', { name: 'Einstellungen' })
  await menu.getByRole('tab', { name: section, exact: true }).click()
  return menu
}
async function closeSettings(page) {
  await page.getByRole('dialog', { name: 'Einstellungen' }).getByRole('button', { name: 'Schließen', exact: true }).click()
}
async function addRound(page, label) {
  const menu = await openSettings(page, 'Playlist')
  await menu.getByLabel('Rundentyp').selectOption({ label })
  await menu.getByRole('button', { name: 'Zur Playlist hinzufügen' }).click()
  await sleep(300)
  return menu
}
async function setRound(page, position, fill) {
  const menu = page.getByRole('dialog', { name: 'Einstellungen' })
  await menu.getByRole('tab', { name: 'Spiele', exact: true }).click()
  const round = menu.getByRole('tabpanel', { name: 'Spiele' }).getByRole('listitem').nth(position)
  await fill(round)
  await round.getByRole('button', { name: `Runde ${position + 1} übernehmen` }).click()
  await sleep(300)
}
async function chooseLook(page, look) {
  const menu = await openSettings(page, 'Raum')
  await menu.getByRole('radio', { name: look }).click()
  await closeSettings(page)
}
async function nextRound(admin) {
  await admin.getByRole('button', { name: 'Nächste Runde starten' }).click({ timeout: 60_000 })
}

;(async () => {
  const browser = await chromium.launch()
  const ctx = async (o) => (await browser.newContext({ ...o, baseURL: BASE })).newPage()
  const anna = await ctx(PHONE)
  const ben = await ctx(PHONE)
  const carla = await ctx(PHONE)
  const dennis = await ctx(PHONE)
  const tv = await ctx(TV)
  const pages = { anna, ben, carla, dennis, tv }
  try {

  // Accounts for Anna and Carla, so that profile and leaderboard have an evening to show
  const suffix = String(Date.now() % 1000)
  for (const [page, name] of [[anna, 'Anna'], [carla, 'Carla']]) {
    await page.goto('/')
    await page.getByLabel('Benutzername').fill(name + suffix)
    await page.getByLabel('Passwort').fill('geheim12')
    await page.getByRole('button', { name: 'Registrieren' }).click()
    await page.getByRole('region', { name: 'Konto' }).getByText(/Angemeldet als/).waitFor()
  }

  // Start page and figure builder
  await anna.goto('/')
  await anna.getByLabel('Spitzname').fill('Anna')
  await anna.getByRole('radio', { name: 'Rot' }).check()
  await shot(anna, 'phone-start')
  await anna.getByRole('button', { name: 'Figur bearbeiten' }).click()
  await shot(anna, 'phone-figur')
  await anna.getByRole('dialog', { name: 'Figur' }).getByRole('button', { name: 'Fertig' }).click()
  await anna.getByRole('button', { name: 'Raum eröffnen' }).click()
  await anna.getByRole('button', { name: 'Raum verlassen' }).waitFor()
  const link = await anna.locator('dt:text-is("Einladungslink") + dd').textContent()

  for (const [page, name, team] of [[ben, 'Ben', 'Rot'], [carla, 'Carla', 'Blau'], [dennis, 'Dennis', 'Blau']]) {
    await page.goto(link)
    await page.getByLabel('Spitzname').fill(name)
    await page.getByRole('radio', { name: team }).check()
    await page.getByRole('button', { name: 'Beitreten' }).click()
    await page.getByRole('button', { name: 'Raum verlassen' }).waitFor()
  }
  await tv.goto(link)
  await tv.getByRole('button', { name: 'Zuschauen' }).click()
  await tv.getByRole('main', { name: 'Zuschaueransicht' }).waitFor()

  // Playlist: survey board, majority wins, who am I
  await addRound(anna, 'Umfragebrett')
  await setRound(anna, 0, async (r) => {
    await r.getByLabel('Zahl der Fragen').fill('1')
    await r.getByLabel('Antworten auf dem Brett').selectOption('5')
    // Keeps the final scores below 100, which the Pixel TV cuts off (#79).
  })
  await addRound(anna, 'Mehrheit gewinnt')
  await setRound(anna, 1, async (r) => {
    await r.getByLabel('Zahl der Fragen').fill('1')
    await r.getByLabel('Punkte je Frage').fill('6')
  })
  await addRound(anna, 'Schätzduell')
  await setRound(anna, 2, async (r) => r.getByLabel('Zahl der Fragen').fill('1'))
  await addRound(anna, 'Undercover')
  await setRound(anna, 3, async (r) => {
    await r.getByLabel('Zahl der Wortpaare').fill('1')
    await r.getByLabel('Hinweisrunden').fill('1')
    await r.getByLabel('Punkte je Wortpaar').fill('10')
  })
  await addRound(anna, 'Wer bin ich?')
  await anna.getByRole('dialog', { name: 'Einstellungen' }).getByRole('tab', { name: 'Playlist', exact: true }).click()
  await shot(anna, 'phone-playlist')
  await anna.getByRole('dialog', { name: 'Einstellungen' }).getByRole('tab', { name: 'Spiele', exact: true }).click()
  await shot(anna, 'phone-spiele', { wait: 500 })
  await anna.getByRole('dialog', { name: 'Einstellungen' }).getByRole('tab', { name: 'Playlist', exact: true }).click()
  await closeSettings(anna)
  await shot(anna, 'phone-lobby')
  await shot(tv, 'tv-lobby')

  // Survey board
  await anna.getByRole('button', { name: 'Abend starten' }).click()
  const board = (p) => p.getByRole('list', { name: 'Brett' })
  await board(tv).getByRole('listitem').first().waitFor()
  await sleep(4000)
  const body = await tv.locator('body').innerText()
  const survey = surveys.find((s) => body.includes(s.question))
  if (!survey) throw new Error('question not found')
  const answers = survey.answers.slice(0, 6).map((a) => a.text)
  console.log(survey.question, answers)
  await shot(carla, 'phone-buzzer')
  await anna.getByRole('button', { name: 'Buzzer' }).click()
  await anna.getByLabel('Antwort', { exact: true }).fill(answers[1])
  await shot(anna, 'phone-umfrage-antwort', { wait: 300 })
  await anna.getByRole('button', { name: 'Abschicken' }).click()
  await sleep(3000)
  // Control goes to a team; let whoever's turn it is answer
  async function teamAnswer(text) {
    for (let t = 0; t < 40; t++) {
      for (const p of [anna, ben, carla, dennis]) {
        const field = p.getByLabel('Antwort', { exact: true }).first()
        if ((await field.isVisible().catch(() => false)) && (await field.isEnabled().catch(() => false))) {
          await field.fill(text)
          await p.getByRole('button', { name: 'Abschicken' }).click()
          await sleep(2500)
          return p
        }
      }
      if (await anna.getByRole('button', { name: 'Nächste Runde starten' }).isVisible()) return
      await sleep(500)
    }
    console.log('nobody could answer', text)
  }
  // Carla might counter first
  await teamAnswer(answers[0])
  await sleep(2000)
  await teamAnswer(answers[3])
  await teamAnswer('Zzzz Quatsch')
  await shot(tv, 'tv-umfragebrett', { wait: 2500 })
  for (const p of [anna, ben, carla, dennis]) {
    if (await p.getByLabel('Antwort', { exact: true }).first().isVisible().catch(() => false)) {
      await shot(p, 'phone-umfragebrett-zug'); break
    }
  }
  // Looks
  await chooseLook(anna, 'Primetime')
  await shot(tv, 'tv-umfragebrett-primetime', { wait: 2500 })
  await shot(ben, 'phone-umfragebrett-primetime')
  await chooseLook(anna, 'Comic-Pop')
  await shot(tv, 'tv-umfragebrett-comic-pop', { wait: 2500 })
  await shot(ben, 'phone-umfragebrett-comic-pop')
  await chooseLook(anna, 'Pixel')
  for (let i = 0; i < 6; i++) { if (await anna.getByRole('button', { name: 'Nächste Runde starten' }).isVisible()) break; await teamAnswer(`Zzzz Falsch ${i}`) }
  await anna.getByRole('button', { name: 'Nächste Runde starten' }).waitFor({ timeout: 60_000 })
  await shot(tv, 'tv-rundenpause', { wait: 1500 })
  await nextRound(anna)

  // Majority wins
  await tv.getByText('Frage 1 von 1').first().waitFor()
  await sleep(3500)
  const majorityAnswers = { anna: 'Pizza', ben: 'Pizza', carla: 'Pasta', dennis: 'pizza' }
  await anna.getByPlaceholder('Deine Antwort').fill(majorityAnswers.anna)
  await anna.getByRole('button', { name: 'Abschicken' }).click()
  await ben.getByPlaceholder('Deine Antwort').fill(majorityAnswers.ben)
  await ben.getByRole('button', { name: 'Abschicken' }).click()
  await carla.getByPlaceholder('Deine Antwort').fill(majorityAnswers.carla)
  await shot(carla, 'phone-mehrheit', { wait: 300 })
  await shot(tv, 'tv-mehrheit-frage')
  await carla.getByRole('button', { name: 'Abschicken' }).click()
  await dennis.getByPlaceholder('Deine Antwort').fill(majorityAnswers.dennis)
  await dennis.getByRole('button', { name: 'Abschicken' }).click()
  await tv.getByRole('list', { name: 'Antwortgruppen' }).waitFor()
  await shot(tv, 'tv-mehrheit-aufloesung', { wait: 3000 })
  await shot(carla, 'phone-mehrheit-aufloesung', { wait: 0 })
  await anna.getByRole('button', { name: 'Nächste Runde starten' }).waitFor({ timeout: 60_000 })
  await nextRound(anna)

  // Estimation duel
  await anna.getByPlaceholder('Deine Schätzung').waitFor({ timeout: 30_000 })
  await sleep(3500)
  const estBody = await tv.locator('body').innerText()
  const estimation = estimations.find((e) => estBody.includes(e.question))
  if (!estimation) throw new Error('estimation question not found')
  const right = estimation.answer
  const guesses = [[anna, 0.8], [ben, 1.35], [carla, 0.97], [dennis, 1.6]]
  for (const [page, factor] of guesses.slice(0, 2)) {
    await page.getByPlaceholder('Deine Schätzung').pressSequentially(String(Math.max(1, Math.round(right * factor))))
    await page.getByRole('button', { name: 'Abschicken' }).click()
  }
  await carla.getByPlaceholder('Deine Schätzung').pressSequentially(String(Math.round(right * 0.97)))
  await shot(carla, 'phone-schaetzduell', { wait: 500 })
  await shot(tv, 'tv-schaetzduell')
  await carla.getByRole('button', { name: 'Abschicken' }).click()
  await dennis.getByPlaceholder('Deine Schätzung').pressSequentially(String(Math.round(right * 1.6)))
  await dennis.getByRole('button', { name: 'Abschicken' }).click()
  await tv.getByRole('figure', { name: 'Zahlenstrahl' }).waitFor({ timeout: 30_000 })
  await shot(tv, 'tv-schaetzduell-aufloesung', { wait: 3500 })
  await shot(carla, 'phone-schaetzduell-aufloesung', { wait: 0 })
  await anna.getByRole('button', { name: 'Nächste Runde starten' }).waitFor({ timeout: 60_000 })
  await nextRound(anna)

  // Undercover
  const all = { Anna: anna, Ben: ben, Carla: carla, Dennis: dennis }
  await anna.getByRole('button', { name: /^Dein Wort: / }).waitFor({ timeout: 30_000 })
  const words = {}
  for (const [name, page] of Object.entries(all)) {
    words[name] = (await page.getByRole('button', { name: /^Dein Wort: / }).getAttribute('aria-label')).replace('Dein Wort: ', '')
  }
  const counts = {}
  for (const w of Object.values(words)) counts[w] = (counts[w] || 0) + 1
  const majorityWord = Object.keys(counts).find((w) => counts[w] > 1)
  const spy = Object.keys(words).find((n) => words[n] !== majorityWord)
  console.log(words, spy)
  const clues = ['Kenne ich gut', 'Eher alltäglich', 'Mag fast jeder', 'Gibt es überall']
  for (let i = 0; i < 4; i++) {
    let done = false
    for (let t = 0; t < 40 && !done; t++) {
      for (const page of Object.values(all)) {
        if (await page.getByText('Du bist dran: Gib einen Hinweis zu deinem Wort.').isVisible()) {
          if (i === 2) {
            await shot(page, 'phone-undercover', { wait: 300 })
            await shot(tv, 'tv-undercover', { wait: 0 })
          }
          await page.getByPlaceholder('Dein Hinweis').fill(clues[i])
          await page.getByRole('button', { name: 'Abschicken' }).click()
          await sleep(1500)
          done = true
          break
        }
      }
      if (!done) await sleep(500)
    }
  }
  await tv.getByRole('heading', { name: 'Wer ist der Spion? Stimmt ab!' }).waitFor({ timeout: 30_000 })
  const accusers = Object.entries(all).filter(([n]) => n !== spy)
  for (const [, page] of accusers.slice(0, 2)) {
    await page.getByRole('list', { name: 'Abstimmung' }).getByRole('button', { name: spy }).click()
  }
  await shot(accusers[2][1], 'phone-undercover-abstimmung', { wait: 500 })
  await shot(tv, 'tv-undercover-abstimmung', { wait: 0 })
  await accusers[2][1].getByRole('list', { name: 'Abstimmung' }).getByRole('button', { name: spy }).click()
  await all[spy].getByRole('list', { name: 'Abstimmung' }).getByRole('button', { name: accusers[0][0] }).click()
  await all[spy].getByRole('textbox', { name: 'Wort der Mehrheit' }).fill(majorityWord, { timeout: 30_000 })
  await shot(all[spy], 'phone-undercover-spion', { wait: 300 })
  await all[spy].getByRole('button', { name: 'Raten' }).click()
  await tv.getByRole('region', { name: 'Auflösung' }).waitFor({ timeout: 30_000 })
  await shot(tv, 'tv-undercover-aufloesung', { wait: 3000 })
  await anna.getByRole('button', { name: 'Nächste Runde starten' }).waitFor({ timeout: 60_000 })
  await nextRound(anna)

  // Who am I
  const standings = (p) => p.getByRole('list', { name: 'Spieler' })
  async function termOf(p, nick) {
    return standings(p).getByRole('listitem').filter({ hasText: nick }).getByTestId('term').textContent()
  }
  await anna.getByRole('heading', { name: /ist am Zug/ }).waitFor({ timeout: 30_000 })
  await sleep(3500)
  const players = { Anna: anna, Ben: ben, Carla: carla, Dennis: dennis }
  const terms = {
    Anna: await termOf(ben, 'Anna'), Ben: await termOf(anna, 'Ben'),
    Carla: await termOf(anna, 'Carla'), Dennis: await termOf(anna, 'Dennis'),
  }
  console.log(terms)
  const atTurn = async () => {
    const h = await anna.getByRole('heading', { name: /ist am Zug/ }).textContent()
    return h.replace(' ist am Zug', '').trim()
  }
  let who = await atTurn()
  const asker = players[who]
  await asker.getByPlaceholder('Deine Frage, z. B. Bin ich ein Mensch?').fill('Kann man mich essen?')
  await asker.getByRole('button', { name: 'Abschicken' }).click()
  await sleep(1500)
  const voters = Object.entries(players).filter(([n]) => n !== who)
  await voters[0][1].getByRole('region', { name: 'Abstimmung' }).getByRole('button', { name: 'Nein' }).click()
  await shot(voters[1][1], 'phone-werbinich-abstimmung')
  await shot(tv, 'tv-werbinich')
  await shot(asker, 'phone-werbinich-am-zug')
  for (const [, p] of voters.slice(1)) {
    await p.getByRole('region', { name: 'Abstimmung' }).getByRole('button', { name: 'Nein' }).click()
  }
  for (let i = 0; i < 4; i++) {
    await sleep(2500)
    who = await atTurn().catch(() => null)
    if (!who) break
    await players[who].getByLabel('Tipp', { exact: true }).fill(terms[who])
    await players[who].getByRole('button', { name: 'Tipp abgeben' }).click()
  }
  await tv.getByRole('list', { name: 'Auflösung' }).waitFor({ timeout: 30_000 })
  await shot(tv, 'tv-werbinich-aufloesung', { wait: 2500 })

  // Result
  await tv.getByRole('heading', { name: /gewinnt|Unentschieden/ }).waitFor({ timeout: 40_000 })
  await shot(tv, 'tv-ergebnis', { wait: 4000 })
  await shot(anna, 'phone-ergebnis')

  // Profile and leaderboard
  for (const [page, name] of [[carla, 'Carla'], [anna, 'Anna']]) {
    await page.goto('/profil')
    await page.getByLabel('Spitzname').fill(name)
    await page.getByRole('button', { name: 'Speichern' }).first().click()
    await sleep(1000)
  }
  await anna.reload()
  await shot(anna, 'phone-profil', { wait: 2000 })
  await anna.goto('/bestenliste')
  await shot(anna, 'phone-bestenliste', { wait: 2000 })
  await browser.close()
  } catch (e) { console.error(e); for (const [n,p] of Object.entries(pages)) { await p.screenshot({ path: `/tmp/fail-${n}.png` }).catch(()=>{}) } process.exit(1) }
})()
