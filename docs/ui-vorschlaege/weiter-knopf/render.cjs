const { chromium } = require('playwright')
const path = require('path')
;(async () => {
  const b = await chromium.launch()
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })
  await p.goto('file://' + path.join(__dirname, 'mockup.html'))
  await p.evaluate(() => document.fonts.ready)
  const out = path.join(__dirname, '../../screenshots/manual-advance')
  for (const [id, name] of [['settings','phone-setting'],['admin','phone-admin-next'],['player','phone-player-waits'],['tv','tv-standings-waiting'],['tvauto','tv-standings-automatic']]) {
    await p.locator('#' + id).screenshot({ path: `${out}/${name}.png` })
  }
  await b.close()
})()
