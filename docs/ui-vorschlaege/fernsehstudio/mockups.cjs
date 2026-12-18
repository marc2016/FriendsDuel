// Zeichnet die Mockups für die Fernsehshow (Studio, Moderator, Spielankündigung, Publikum, Tempo).
// Aufruf vom Repository aus: node docs/ui-vorschlaege/fernsehstudio/mockups.cjs
const path = require('path')
const fs = require('fs')
const { chromium } = require('playwright')

const here = __dirname
const out = path.join(here, 'bilder')
fs.mkdirSync(out, { recursive: true })
const fonts = path.join(here, '../../../web/node_modules/@fontsource')
const font = (name, file) =>
  `@font-face{font-family:'${name}';src:url('file://${fonts}/${file}') format('woff2')}`

const CSS = `
${font('Pixel Text', 'jersey-15/files/jersey-15-latin-400-normal.woff2')}
${font('Press Start 2P', 'press-start-2p/files/press-start-2p-latin-400-normal.woff2')}
*{box-sizing:border-box}
body{margin:0;background:#05030c;color:#f4f0ff;font-family:'Pixel Text',monospace;overflow:hidden}
.screen{position:relative;overflow:hidden}
canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}
.scan{position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgb(0 0 0/.18) 0 2px,transparent 2px 6px);pointer-events:none}
.arcade{font-family:'Press Start 2P',monospace;letter-spacing:.08em}
.plate{background:rgb(18 10 46/.88);border:3px solid #6b5aa8;box-shadow:6px 6px 0 #05030c}
.gold{color:#ffd23f}.muted{color:#e4dffa}.red{color:#ff6a7a}.blue{color:#7ab8ff}
.score{position:absolute;bottom:28px;width:340px;height:150px;display:flex;align-items:center;justify-content:space-between;padding:0 40px;font-family:'Press Start 2P';font-size:34px;border:4px solid #fff4;box-shadow:6px 6px 0 #05030c}
.score b{font-size:64px}
.btn{display:block;text-align:center;font-family:'Press Start 2P';font-size:20px;padding:22px;background:#ffd23f;color:#120a2e;border:4px solid #fff4c0;box-shadow:6px 6px 0 #6b4a12}
.chip{display:inline-flex;gap:8px;align-items:center;padding:6px 14px;margin:4px;font-size:26px;border:3px solid #6b5aa8;background:#1a0f3d}
.chip.ok{border-color:#3fffb0;color:#3fffb0}
`

const page = (w, h, body, script = '') => `<html><head><style>${CSS}</style></head><body>
<div class="screen" style="width:${w}px;height:${h}px">${body}<div class="scan"></div></div>
<script>${fs.readFileSync(path.join(here, 'studio.js'), 'utf8')}</script>
<script>
document.fonts.load('8px "Press Start 2P"').then(()=>document.fonts.load('8px "Pixel Text"')).then(()=>{
  for (const c of document.querySelectorAll('canvas[data-studio]')) {
    const o = JSON.parse(c.dataset.studio || '{}')
    Studio.paint(c.getContext('2d'), c.width, c.height, c.width > c.height ? 0.66 : 0.86, o)
  }
  ${script}
  document.body.dataset.ready = '1'
})
</script></body></html>`

const tvScores = (red = 0, blue = 0) => `
<div class="score" style="left:40px;background:#c8203a">ROT <b>${red}</b></div>
<div class="score" style="right:40px;background:#1f63b8">BLAU <b>${blue}</b></div>`

const figureCanvas = (id, w = 480, h = 270) => `<canvas id="${id}" width="${w}" height="${h}"></canvas>`

const shots = [
  // 1. Studio als einziger Hintergrund
  {
    name: 'tv-studio',
    w: 1600,
    h: 900,
    html: `<canvas data-studio='{}' width="320" height="180"></canvas>`,
  },
  {
    name: 'phone-studio',
    w: 390,
    h: 844,
    html: `<canvas data-studio='{}' width="130" height="282"></canvas>`,
  },
  // 2. Moderator begrüßt die ankommenden Figuren
  {
    name: 'tv-moderator',
    w: 1600,
    h: 900,
    html: `<canvas data-studio='{"focus":0.5,"screen":false}' width="320" height="180"></canvas>
      ${figureCanvas('f')}
      <div class="plate" style="position:absolute;left:560px;top:150px;width:520px;padding:22px 28px;font-size:40px;line-height:1.15">
        „Applaus für <span class="red">Anna</span> aus Team Rot! Schön, dass du da bist.“
      </div>
      <div style="position:absolute;left:0;right:0;bottom:70px;display:flex;justify-content:center">
        <div style="display:flex;box-shadow:6px 6px 0 #05030c">
          <div class="arcade" style="background:#ffd23f;color:#120a2e;padding:18px 22px;font-size:18px">NEU IM STUDIO</div>
          <div style="background:#c8203a;padding:10px 26px;font-size:42px">Anna · Team Rot</div>
        </div>
      </div>
      <div class="arcade muted" style="position:absolute;right:40px;top:110px;font-size:16px">GAST 1 VON 4</div>`,
    script: `const c=document.getElementById('f').getContext('2d');
      Studio.figure(c,300,108,3,'host','mic');Studio.figure(c,160,120,3,'red','wave');`,
  },
  {
    name: 'phone-moderator',
    w: 390,
    h: 844,
    html: `<canvas data-studio='{"screen":false}' width="130" height="282"></canvas>
      ${figureCanvas('f', 130, 282)}
      <div class="plate" style="position:absolute;left:20px;right:20px;top:40px;padding:18px;font-size:28px;line-height:1.15">
        <div class="arcade gold" style="font-size:12px;margin-bottom:10px">DU BIST DRAN</div>
        Der Moderator begrüßt dich gerade auf dem großen Bildschirm.
      </div>
      <div style="position:absolute;left:20px;right:20px;top:250px"><span class="btn">WINKEN</span></div>`,
    script: `const c=document.getElementById('f').getContext('2d');Studio.figure(c,50,212,2,'red','wave');`,
  },
  // 3. Ankündigung des nächsten Spiels
  {
    name: 'tv-ankuendigung',
    w: 1600,
    h: 900,
    html: `<canvas data-studio='{"onAir":true}' width="320" height="180" style="filter:brightness(.45)"></canvas>
      ${figureCanvas('f')}
      <div class="plate" style="position:absolute;left:330px;top:60px;width:940px;height:660px;padding:30px 36px;border-color:#ffd23f">
        <div class="arcade muted" style="font-size:16px">ALS NÄCHSTES · RUNDE 2 VON 5</div>
        <div class="arcade gold" style="font-size:48px;margin:18px 0 22px">SCHÄTZDUELL</div>
        <div style="display:flex;gap:28px">
          <div style="width:460px;height:260px;position:relative;border:3px solid #6b5aa8;background:#0b0620;flex:none">
            <canvas id="clip" width="230" height="130"></canvas>
            <div class="arcade" style="position:absolute;left:10px;top:10px;font-size:11px;background:#ff3f5a;padding:4px 6px">BEISPIEL</div>
            <div style="position:absolute;left:0;right:0;bottom:0;height:8px;background:#2a1850"><div style="width:62%;height:100%;background:#ffd23f"></div></div>
          </div>
          <div style="font-size:30px;line-height:1.2">
            Eine Frage mit einer Zahl als Antwort. Jeder schätzt geheim auf dem Handy.
            <div class="gold" style="margin-top:16px">So geht's</div>
            <div class="muted">1. Zahl eintippen<br>2. Abschicken, bevor die Zeit abläuft<br>3. Wer am nächsten dran ist, holt Punkte</div>
          </div>
        </div>
        <div class="muted" style="font-size:26px;margin:24px 0 8px">5 Fragen · 30 s je Frage · bis zu 10 Punkte</div>
        <div><span class="chip ok">✓ Anna</span><span class="chip ok">✓ Ben</span><span class="chip ok">✓ Carla</span><span class="chip">… Dennis</span>
        <span class="arcade muted" style="font-size:14px;margin-left:12px">3 VON 4 BEREIT</span></div>
      </div>`,
    script: `const f=document.getElementById('f').getContext('2d');Studio.figure(f,400,120,3,'host','mic');
      const c=document.getElementById('clip').getContext('2d');
      c.fillStyle='#120a2e';c.fillRect(0,0,230,130);
      c.fillStyle='#2a1850';c.fillRect(15,14,200,26);c.fillStyle='#e4dffa';c.font='12px "Pixel Text"';c.textBaseline='middle';
      c.fillText('Wie hoch ist die Zugspitze in Metern?',22,27);
      [['Anna','2.500','#ff6a7a',0],['Carla','3.100','#7ab8ff',1],['Ben','2.900','#ff6a7a',2]].forEach(([n,v,col,i])=>{
        c.fillStyle='#1a0f3d';c.fillRect(15,52+i*22,200,18);c.fillStyle=col;c.fillText(n,22,61+i*22);c.fillStyle='#f4f0ff';c.fillText(v,150,61+i*22)});
      c.fillStyle='#3fffb0';c.fillRect(15,96,200,1);c.fillRect(15,74,3,18);`,
  },
  {
    name: 'phone-ankuendigung',
    w: 390,
    h: 844,
    html: `<canvas data-studio='{}' width="130" height="282" style="filter:brightness(.4)"></canvas>
      <div class="plate" style="position:absolute;left:14px;right:14px;top:20px;bottom:20px;padding:18px;border-color:#ffd23f">
        <div class="arcade muted" style="font-size:10px">RUNDE 2 VON 5</div>
        <div class="arcade gold" style="font-size:20px;margin:10px 0 14px">SCHÄTZDUELL</div>
        <div style="height:170px;border:3px solid #6b5aa8;background:#120a2e;position:relative;font-size:18px;padding:10px">
          <div style="background:#2a1850;padding:6px 8px">Wie hoch ist die Zugspitze?</div>
          <div style="margin-top:10px;display:flex;justify-content:space-between;background:#1a0f3d;padding:6px 8px"><span>Deine Schätzung</span><b class="gold">2.900</b></div>
          <div class="arcade" style="position:absolute;right:8px;bottom:8px;font-size:9px;background:#ff3f5a;padding:3px 5px">BEISPIEL</div>
        </div>
        <div style="font-size:23px;line-height:1.15;margin-top:14px">Jeder schätzt geheim eine Zahl. Wer am nächsten dran ist, holt Punkte für sein Team.</div>
        <div class="muted" style="font-size:20px;margin-top:10px">5 Fragen · 30 s je Frage</div>
        <div style="position:absolute;left:18px;right:18px;bottom:70px"><span class="btn">ANNEHMEN</span></div>
        <div class="muted" style="position:absolute;left:18px;right:18px;bottom:22px;font-size:20px;text-align:center">Bereit: Anna, Ben, Carla</div>
      </div>`,
  },
  // 4. Publikum klatscht bei Punkten
  {
    name: 'tv-publikum',
    w: 1600,
    h: 900,
    html: `<canvas data-studio='{"audience":true,"clap":true,"beams":["#7a5a2a","#6a2a7a","#7a5a2a"]}' width="320" height="180"></canvas>
      <div class="arcade" style="position:absolute;left:640px;top:150px;width:320px;text-align:center;font-size:30px;padding:16px;background:#ff3f5a;color:#fff4f4;border:4px solid #ffb3bb;box-shadow:0 0 0 6px #7a1830,6px 6px 0 10px #05030c">APPLAUS</div>
      <div class="plate" style="position:absolute;left:470px;top:300px;width:660px;padding:22px;text-align:center;font-size:40px">
        Ben trifft fast genau: <span class="gold">2.950 m</span>
        <div class="arcade red" style="font-size:44px;margin-top:16px">+10 ROT</div>
      </div>
      ${tvScores(10, 0)}`,
  },
  // 5. Tempo: eine Frage im Schätzduell heute und mit Pausen
  {
    name: 'tempo-zeitleiste',
    w: 1600,
    h: 480,
    html: `<div style="position:absolute;inset:0;background:#0b0620"></div>
      <div style="position:absolute;left:40px;top:30px;right:40px">
        <div class="arcade gold" style="font-size:22px">EINE FRAGE IM SCHÄTZDUELL</div>
        ${[
          ['HEUTE', [['Frage + Schätzen', 30, '#1f63b8'], ['Auflösung', 12, '#6b5aa8'], ['nächste Frage', 0, '#000']]],
          ['VORSCHLAG', [['Ansage', 4, '#ffd23f'], ['Frage + Schätzen', 30, '#1f63b8'], ['Spannung', 6, '#ff9a3f'], ['Auflösung', 12, '#6b5aa8'], ['Applaus', 4, '#ff3f5a'], ['Stand', 5, '#3fffb0']]],
        ].map(([label, parts]) => `
          <div class="arcade muted" style="font-size:16px;margin:34px 0 10px">${label} · ${parts.reduce((a, p) => a + p[1], 0)} s</div>
          <div style="display:flex;height:110px;gap:4px">
            ${parts.filter((p) => p[1] > 0).map(([n, s, c]) => `<div style="width:${s * 20}px;background:${c};color:#120a2e;padding:10px;font-size:26px;line-height:1.05;overflow:hidden"><b>${n}</b><br>${s} s</div>`).join('')}
          </div>`).join('')}
        <div class="muted" style="font-size:26px;margin-top:30px">Ansage: der Moderator liest die Frage vor. Spannung: die Schätzungen erscheinen einzeln. Applaus und Stand nach jedem Punkt.</div>
      </div>`,
  },
]

;(async () => {
  const browser = await chromium.launch()
  const tab = await browser.newPage()
  for (const s of shots) {
    await tab.setViewportSize({ width: s.w, height: s.h })
    const file = path.join('/tmp', `mock-${s.name}.html`)
    fs.writeFileSync(file, page(s.w, s.h, s.html, s.script))
    await tab.goto('file://' + file)
    await tab.waitForSelector('body[data-ready]')
    await tab.screenshot({ path: path.join(out, `${s.name}.png`) })
    console.log('shot', s.name)
  }
  await browser.close()
})()
