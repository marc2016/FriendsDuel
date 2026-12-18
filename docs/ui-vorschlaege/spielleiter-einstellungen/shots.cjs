const { chromium } = require('/home/user/friendsduel/web/node_modules/playwright')
;(async () => {
  const b = await chromium.launch()
  const shots = [
    ['tv-host-settings-games', 'v=desk&s=spiele', { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }],
    ['tv-host-settings-room', 'v=desk&s=raum', { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }],
    ['phone-host-settings-games', 'v=phone&s=spiele&open=inhalt,regeln', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }],
    ['phone-host-settings-times', 'v=phone&s=spiele&open=zeit', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }],
    ['phone-host-settings-room', 'v=phone&s=raum&open=raum,spieler,x', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }],
  ]
  for (const [n, qs, o] of shots) {
    const p = await (await b.newContext(o)).newPage()
    await p.goto('http://localhost:5173/mockup-settings.html?' + qs)
    await p.waitForTimeout(1200)
    await p.screenshot({ path: `/tmp/mk/${n}.png` })
  }
  await b.close()
})()
