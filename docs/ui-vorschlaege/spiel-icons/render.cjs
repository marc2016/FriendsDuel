const fs = require('fs')
const { chromium } = require('playwright')
const path = require('path')
const { ICONS, svg } = require('./icons.cjs')

const fonts = path.join(__dirname, 'node_modules/@fontsource')
const css = `
@font-face { font-family: 'Pixelify Sans'; src: url(data:font/woff2;base64,${fs.readFileSync(fonts+'/pixelify-sans/files/pixelify-sans-latin-400-normal.woff2').toString('base64')}); }
@font-face { font-family: 'Press Start 2P'; src: url(data:font/woff2;base64,${fs.readFileSync(fonts+'/press-start-2p/files/press-start-2p-latin-400-normal.woff2').toString('base64')}); }
body { margin: 0; background: #0b0620; color: #f4f0ff; font-family: 'Pixelify Sans', monospace; }
h1 { font-family: 'Press Start 2P'; font-size: 20px; color: #ffd23f; margin: 0 0 6px; text-transform: uppercase; }
.sub { color: #b9b0e8; font-size: 18px; margin-bottom: 22px; }
.tile { background: #1b1240; border: 4px solid #6b5ad0; box-shadow: 4px 4px 0 #000; display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 16px 8px 12px; }
.tile .name { font-size: 18px; text-align: center; }
.tag { font-size: 13px; padding: 1px 6px; border: 2px solid; }
.main { color: #3fdc7a; } .pr { color: #ffd23f; } .plan { color: #b9b0e8; }
svg { image-rendering: pixelated; }
`
const STATUS = {
  surveyBoard: 'main', posterRound: 'main', majorityGame: 'main', estimationDuel: 'main', whoAmI: 'main',
  undercover: 'pr', cityCountryRiver: 'pr',
}
const LABEL = { main: 'spielbar', pr: 'im PR', plan: 'geplant' }

const sheet = `<html><head><style>${css}
.wrap { padding: 32px 40px; }
.grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 18px; }
</style></head><body><div class="wrap">
<h1>Spiel-Icons im Pixel-Look</h1>
<div class="sub">Vorschlag: je Spiel ein eigenes Icon, 16 × 16 Pixel, ganze Vielfache (hier × 6)</div>
<div class="grid">${ICONS.map((i) => {
  const s = STATUS[i.id] || 'plan'
  return `<div class="tile">${svg(i.grid, 96)}<div class="name">${i.name}</div><div class="tag ${s}">${LABEL[s]}</div></div>`
}).join('')}</div></div></body></html>`

const sizes = `<html><head><style>${css}
.wrap { padding: 28px 36px; }
.row { display: flex; align-items: flex-end; gap: 28px; margin-bottom: 18px; }
.col { display: flex; flex-direction: column; align-items: center; gap: 6px; color: #b9b0e8; font-size: 14px; }
</style></head><body><div class="wrap">
<h1>Größen</h1><div class="sub">16 px (Liste), 32 px (Playlist), 64 px (Karte), 128 px (Hauptbildschirm)</div>
${ICONS.slice(0, 5).map((i) => `<div class="row">${[16, 32, 64, 128].map((n) => `<div class="col">${svg(i.grid, n)}<span>${n} px</span></div>`).join('')}<div class="col" style="font-size:20px;color:#f4f0ff;align-self:center">${i.name}</div></div>`).join('')}
</div></body></html>`

const pick = ['surveyBoard', 'whoAmI', 'estimationDuel', 'majorityGame', 'undercover']
const summary = { surveyBoard: '5 Fragen', whoAmI: 'Alle Spieler', estimationDuel: '8 Fragen', majorityGame: '6 Fragen', undercover: '3 Runden' }
const phone = `<html><head><style>${css}
.wrap { padding: 18px; }
h2 { font-family: 'Press Start 2P'; font-size: 16px; background: #ffd23f; color: #0b0716; padding: 10px 12px; margin: 0 0 14px; }
.card { background: #1b1240; border: 3px solid #6b5ad0; padding: 14px; }
li { display: flex; align-items: center; gap: 12px; padding: 8px 0; border-bottom: 2px dashed #2b2160; }
ol { list-style: none; margin: 0; padding: 0; }
.t { font-size: 20px; } .s { color: #b9b0e8; font-size: 15px; }
.badge { margin-left: auto; background: #2b3a9a; padding: 2px 8px; font-size: 16px; }
.box { background: #0b0620; border: 2px solid #6b5ad0; padding: 4px; display: flex; }
</style></head><body><div class="wrap"><div class="card">
<h2>PLAYLIST</h2><ol>${pick.map((id, n) => {
  const i = ICONS.find((x) => x.id === id)
  return `<li><span class="box">${svg(i.grid, 32)}</span><div><div class="t">${n + 1}. ${i.name}</div><div class="s">${summary[id]}</div></div><span class="badge">×1</span></li>`
}).join('')}</ol></div></div></body></html>`

;(async () => {
  const browser = await chromium.launch()
  const shot = async (html, file, viewport, dsf = 2) => {
    const page = await browser.newPage({ viewport, deviceScaleFactor: dsf })
    await page.setContent(html)
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: file, fullPage: true })
    await page.close()
  }
  const out = process.argv[2]
  await shot(sheet, `${out}/alle-icons.png`, { width: 1280, height: 600 })
  await shot(sizes, `${out}/groessen.png`, { width: 760, height: 500 })
  await shot(phone, `${out}/handy-playlist.png`, { width: 390, height: 500 }, 3)
  await browser.close()
})()
