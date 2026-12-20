// Zeichnet die Mockups und Animationen für das Studio mit Tiefe.
// Aufruf vom Repository aus: node docs/ui-vorschlaege/studio-raum/render.cjs
const path = require('path')
const fs = require('fs')
const { execFileSync } = require('child_process')
const { chromium } = require('playwright')

const here = __dirname
const out = path.join(here, '../../screenshots/studio-room')
fs.mkdirSync(out, { recursive: true })
const fonts = path.join(here, '../../../web/node_modules/@fontsource')
const font = (name, file) =>
  `@font-face{font-family:'${name}';src:url('file://${fonts}/${file}') format('woff2')}`
const scene = fs.readFileSync(path.join(here, 'figures.js'), 'utf8') + fs.readFileSync(path.join(here, 'scene.js'), 'utf8')

const CSS = `
${font('Pixel Text', 'vt323/files/vt323-latin-400-normal.woff2')}
*{box-sizing:border-box}
body{margin:0;background:#05030c;color:#f4f0ff;font-family:'Pixel Text',monospace;overflow:hidden;font-size:40px}
.screen{position:relative;overflow:hidden}
canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}
.arcade{font-family:'Pixel Text',monospace;letter-spacing:.08em}
.plate{position:absolute;background:rgb(18 10 46/.9);border:4px solid #6b5aa8;box-shadow:6px 6px 0 #05030c;padding:16px 22px}
.gold{color:#ffd23f}.red{color:#ff6a7a}.blue{color:#7ab8ff}
.bubble{position:absolute;background:#05030c;border:4px solid #ffd23f;padding:14px 22px;font-size:46px;line-height:1.15;box-shadow:6px 6px 0 #6b4a12}
.label{position:absolute;font-family:'Pixel Text';font-size:30px;background:#ffd23f;color:#120a2e;padding:8px 12px;box-shadow:4px 4px 0 #05030c}
`

function html(w, h, cw, ch, options, overlay = '', kind = 'paint') {
  return `<html><head><style>${CSS}</style></head><body>
<div class="screen" style="width:${w}px;height:${h}px"><canvas width="${cw}" height="${ch}"></canvas>${overlay}</div>
<script>${scene}</script>
<script>
const c = document.querySelector('canvas')
window.draw = (o) => { const x = c.getContext('2d'); x.clearRect(0,0,c.width,c.height); Studio.${kind}(x, o) }
draw(${JSON.stringify(options)})
document.fonts.ready.then(() => { document.body.dataset.ready = '1' })
</script></body></html>`
}

async function shot(browser, name, w, h, cw, ch, options, overlay, kind) {
  const page = await browser.newPage({ viewport: { width: w, height: h } })
  await page.setContent(html(w, h, cw, ch, options, overlay, kind))
  await page.waitForSelector('body[data-ready]')
  await page.screenshot({ path: path.join(out, name) })
  await page.close()
}

async function gif(browser, name, w, h, cw, ch, frames, kind) {
  const page = await browser.newPage({ viewport: { width: w, height: h } })
  await page.setContent(html(w, h, cw, ch, frames[0], '', kind))
  await page.waitForSelector('body[data-ready]')
  const dir = fs.mkdtempSync('/tmp/studio-frames-')
  for (let i = 0; i < frames.length; i++) {
    await page.evaluate((o) => window.draw(o), frames[i])
    await page.screenshot({ path: path.join(dir, `f${String(i).padStart(3, '0')}.png`) })
  }
  await page.close()
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '10', '-i', path.join(dir, 'f%03d.png'),
    '-vf', 'split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=none', '-loop', '0', path.join(out, name)])
}

;(async () => {
  const browser = await chromium.launch()
  const only = process.argv[2]
  const want = (n) => !only || n.includes(only)

  if (want('overview')) {
    await shot(browser, 'studio-overview.png', 1860, 540, 1240, 360, { t: 1.2, hostX: 300, hostY: 126, empty: false }, `
      <div class="label" style="left:240px;top:24px">1 TALKSHOW-ECKE</div>
      <div class="label" style="left:1240px;top:24px">2 SPIELBEREICH</div>
      <div class="label" style="left:40px;top:470px">3 PUBLIKUM VORNE</div>
      <div class="label" style="left:900px;top:300px">4 KAMERA</div>`)
  }
  if (want('talk')) {
    await shot(browser, 'tv-talk-show.png', 1920, 1080, 480, 270, { camX: 36, camY: 22, t: 2.1, hostX: 76, hostY: 120, hostFacing: 'right' }, `
      <div class="bubble" style="left:60px;top:800px;width:1000px">Willkommen bei FriendsDuel! Heute: Rot gegen Blau. Anna, wie fühlst du dich?</div>`)
  }
  if (want('between')) {
    await shot(browser, 'tv-between-games.png', 1920, 1080, 480, 270, { camX: 36, camY: 22, t: 0.4, hostX: 90, hostY: 124, applause: true, cheer: true }, `
      <div class="bubble" style="left:60px;top:800px;width:820px">Zurück in der Talkshow-Ecke! Rot führt mit 40 zu 30.</div>
      <div class="plate" style="right:60px;top:770px;width:560px"><div class="arcade gold" style="font-size:20px">ZWISCHENSTAND</div>
      <div style="font-size:44px;margin-top:10px"><span class="red">ROT 40</span> · <span class="blue">BLAU 30</span></div>
      <div style="font-size:30px;margin-top:6px">Als Nächstes: Schätzduell</div></div>`)
  }
  if (want('interview')) {
    await shot(browser, 'tv-interview-close-up.png', 1920, 1080, 960, 540, { camX: 40, camY: 52, k: 6, t: 0.7, hostX: 132, hostY: 124, hostFacing: 'left', dollyX: 640 }, `
      <div class="bubble" style="left:1060px;top:70px;width:800px">Anna, ihr liegt vorne. Wer ist bei euch heute der Joker?</div>
      <div style="position:absolute;left:0;bottom:90px;display:flex;align-items:stretch;box-shadow:6px 6px 0 #05030c">
        <div style="background:#ff3b4f;width:24px"></div>
        <div style="background:#05030c;padding:12px 28px;border:4px solid #ffd23f;border-left:0">
          <div style="font-size:56px;line-height:1">ANNA</div><div class="red" style="font-size:32px">Team Rot · 40 Punkte</div></div></div>`)
  }
  if (want('game')) {
    await shot(browser, 'tv-game-area.png', 1920, 1080, 480, 270, { camX: 340, camY: 12, t: 1.0, hostX: 460, hostY: 110, dollyX: 640, hostFacing: 'left' })
  }
  if (want('audience')) {
    await shot(browser, 'tv-audience.png', 1920, 1080, 320, 180, { t: 0, applause: true }, '', 'paintAudience')
  }
  if (want('walk')) {
    const frames = Array.from({ length: 40 }, (_, i) => ({ camX: 0, t: i / 10 }))
    await gif(browser, 'studio-depth.gif', 960, 540, 640, 360, frames)
  }
  if (want('pan')) {
    const frames = Array.from({ length: 50 }, (_, i) => {
      const k = Math.min(1, Math.max(0, (i - 8) / 34))
      const ease = k * k * (3 - 2 * k)
      return { camX: Math.round(ease * 300), t: i / 10, hostX: 120 + ease * 330, hostFacing: 'right' }
    })
    await gif(browser, 'studio-pan-to-game.gif', 960, 540, 640, 360, frames)
  }
  if (want('clap')) {
    const frames = Array.from({ length: 16 }, (_, i) => ({ t: i / 8, applause: true }))
    await gif(browser, 'audience-clapping.gif', 960, 540, 320, 180, frames, 'paintAudience')
  }
  await browser.close()
})()
