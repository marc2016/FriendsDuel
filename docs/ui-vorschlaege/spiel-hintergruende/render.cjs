// Zeichnet die Hintergrund-Vorschläge für #112 als PNG: je Spiel breit (Fernseher) und hoch
// (Handy), dazu eine Übersicht. Aufruf: node docs/ui-vorschlaege/spiel-hintergruende/render.cjs
const { chromium } = require('playwright')
const fs = require('fs')
const path = require('path')

const here = __dirname
const out = path.join(here, 'bilder')
fs.mkdirSync(out, { recursive: true })

;(async () => {
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } })
  await page.setContent('<html><body style="margin:0;background:#05030c"></body></html>')
  await page.addScriptTag({ path: path.join(here, 'hintergruende.js') })
  const games = await page.evaluate(() =>
    Object.entries(window.GAME_STAGES).map(([key, def]) => ({ key, title: def.title })),
  )
  const pictures = await page.evaluate(() => {
    const draw = (game, width, height, share, scale) => {
      const small = document.createElement('canvas')
      small.width = width
      small.height = height
      window.paintGameStage(small.getContext('2d'), game, width, height, share)
      const big = document.createElement('canvas')
      big.width = width * scale
      big.height = height * scale
      const c = big.getContext('2d')
      c.imageSmoothingEnabled = false
      c.drawImage(small, 0, 0, big.width, big.height)
      c.fillStyle = 'rgba(0,0,0,0.18)'
      for (let y = 0; y < big.height; y += 6) c.fillRect(0, y, big.width, 2)
      return big.toDataURL('image/png')
    }
    const result = {}
    for (const game of Object.keys(window.GAME_STAGES))
      result[game] = { wide: draw(game, 320, 180, 0.66, 4), tall: draw(game, 130, 282, 0.86, 3) }
    return result
  })
  const save = (name, dataUrl) =>
    fs.writeFileSync(path.join(out, name), Buffer.from(dataUrl.split(',')[1], 'base64'))
  for (const { key } of games) {
    save(`tv-${key}.png`, pictures[key].wide)
    save(`phone-${key}.png`, pictures[key].tall)
  }

  const sheet = (list, kind, columns, cellWidth) => `
    <html><head><style>
      body { margin:0; padding:24px; background:#05030c; color:#e4dffa; font:600 20px monospace; }
      .grid { display:grid; grid-template-columns:repeat(${columns}, ${cellWidth}px); gap:18px; }
      img { width:100%; image-rendering:pixelated; display:block; border:2px solid #2a1850; }
      p { margin:6px 0 0; }
    </style></head><body><div class="grid">
    ${list.map((g) => `<div><img src="${pictures[g.key][kind]}"><p>${g.title}</p></div>`).join('')}
    </div></body></html>`
  const shots = [
    ['uebersicht-tv-1.png', games.slice(0, 8), 'wide', 4, 360],
    ['uebersicht-tv-2.png', games.slice(8), 'wide', 4, 360],
    ['uebersicht-phone.png', games, 'tall', 8, 150],
  ]
  for (const [name, list, kind, columns, cell] of shots) {
    await page.setViewportSize({ width: columns * (cell + 18) + 30, height: 400 })
    await page.setContent(sheet(list, kind, columns, cell))
    await page.screenshot({ path: path.join(out, name), fullPage: true })
  }
  await browser.close()
  console.log(games.map((g) => g.key).join(' '))
})()
