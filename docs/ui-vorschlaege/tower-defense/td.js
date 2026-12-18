// Entwurf Turmverteidigung (#4): Spielfelder als echtes Low-Res-Canvas (12 px je Platz),
// mit image-rendering: pixelated hochskaliert. Weg in der mittleren Spalte von oben nach unten.
;(function () {
const { drawStage } = window.Pixel
const T = 12, COLS = 5, ROWS = 10, PATH = 2
const INK = '#0b0716'

// Jeder Spieler hat eine eigene Monsterfarbe; das Monster selbst ist immer dasselbe.
const P = {
  Anna:  { team: 'red',  mon: '#ff5fb0', foe: 'Ben' },
  Carla: { team: 'red',  mon: '#ffa12e', foe: 'Dirk' },
  Ben:   { team: 'blue', mon: '#4be36b', foe: 'Anna' },
  Dirk:  { team: 'blue', mon: '#b77bff', foe: 'Carla' },
}

function mix(hex, f) {
  const n = parseInt(hex.slice(1), 16)
  const ch = [n >> 16, (n >> 8) & 255, n & 255].map((c) => Math.max(0, Math.min(255, Math.round(f > 0 ? c + (255 - c) * f : c * (1 + f)))))
  return '#' + ch.map((c) => c.toString(16).padStart(2, '0')).join('')
}
function rect(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h) }
function sprite(g, ox, oy, rows, pal) {
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (pal[ch]) rect(g, ox + x, oy + y, 1, 1, pal[ch]) }))
}

// ---------- Bausteine ----------
function floor(g, attacker) {
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const x = c * T, y = r * T
    if (c === PATH) {
      rect(g, x, y, T, T, '#3a2a78')
      // Pflaster
      for (let i = 0; i < 4; i++) rect(g, x + 1 + ((r + i) % 2) * 5, y + 1 + i * 3, 4, 2, '#4b3a96')
      rect(g, x, y, 1, T, '#ff2f8e'); rect(g, x + T - 1, y, 1, T, '#ff2f8e')
    } else {
      rect(g, x, y, T, T, (r + c) % 2 ? '#1b1240' : '#1f1549')
      rect(g, x, y, T, 1, '#2a1f5c'); rect(g, x, y, 1, T, '#2a1f5c')
      if ((r * 7 + c * 3) % 5 === 0) rect(g, x + 4 + (r % 3), y + 6, 1, 1, '#3d2d7a')
    }
  }
  // Tor oben, in der Farbe des Angreifers
  const pc = P[attacker].mon
  rect(g, PATH * T + 1, 0, T - 2, 5, INK)
  rect(g, PATH * T + 2, 1, T - 4, 3, mix(pc, -0.45))
  rect(g, PATH * T + 3, 2, T - 6, 1, pc)
  // Ziellinie unten
  for (let i = 0; i < T; i += 2) rect(g, PATH * T + i, ROWS * T - 2, 1, 2, i % 4 ? '#ffd23f' : INK)
}

function tower(g, c, r, team, aim) {
  const x = c * T, y = r * T
  const tc = team === 'red' ? '#ff3b4f' : '#2fa8ff'
  sprite(g, x, y, [
    '............',
    '..kkkkkkkk..',
    '.kGGGGGGGGk.',
    '.kGggggggdk.',
    '.kGgttttgdk.',
    '.kGgtkktgdk.',
    '.kGgtkktgdk.',
    '.kGgttttgdk.',
    '.kgggggggdk.',
    '.kddddddddk.',
    '..kkkkkkkk..',
    '............',
  ], { k: INK, G: '#d8d3f0', g: '#9a92c6', d: '#5c5490', t: tc })
  // Rohr zeigt auf das Ziel
  const [ax, ay] = aim || [0, 1]
  const len = Math.hypot(ax, ay) || 1
  for (let i = 2; i <= 6; i++) {
    const px = Math.round(x + 5.5 + (ax / len) * i), py = Math.round(y + 5.5 + (ay / len) * i)
    rect(g, px - 1, py - 1, 3, 3, INK)
  }
  for (let i = 2; i <= 6; i++) {
    const px = Math.round(x + 5.5 + (ax / len) * i), py = Math.round(y + 5.5 + (ay / len) * i)
    rect(g, px, py, 1, 1, '#6d6699')
  }
}

function barrier(g, r) {
  const x = PATH * T, y = r * T
  // zwei Pfosten, zwei Bretter mit Warnstreifen
  for (const by of [2, 7]) {
    rect(g, x, y + by, 12, 4, INK)
    for (let xx = 0; xx < 10; xx++) for (let yy = 0; yy < 2; yy++)
      rect(g, x + 1 + xx, y + by + 1 + yy, 1, 1, Math.floor((xx + yy + (by === 7 ? 2 : 0)) / 2) % 2 ? '#2a1a10' : '#ffd23f')
  }
  rect(g, x + 2, y, 2, 12, INK); rect(g, x + 8, y, 2, 12, INK)
  rect(g, x + 2, y + 1, 1, 10, '#c48a12'); rect(g, x + 8, y + 1, 1, 10, '#c48a12')
}

const MON = [
  '.k......k.',
  'kCk....kCk',
  'kCCkkkkCCk',
  'kCLLCCCCCk',
  'kCWWCCWWCk',
  'kCWKCCWKCk',
  'kCCCCCCCCk',
  'kCWkWkWkCk',
  'kCCCCCCCDk',
  '.kDDkkDDk.',
  '.kk....kk.',
]
function monster(g, x, y, color, hp, hurt) {
  sprite(g, x, y, MON, { k: INK, C: hurt ? mix(color, 0.35) : color, L: mix(color, hurt ? 0.8 : 0.55), D: mix(color, -0.4), W: '#ffffff', K: INK })
  if (hp !== undefined && hp < 1) {
    rect(g, x + 1, y - 3, 8, 2, INK)
    rect(g, x + 1, y - 3, Math.max(1, Math.round(8 * hp)), 2, hp > 0.4 ? '#3ee07a' : '#ff3b4f')
  }
}
function monsterAt(g, row, off, color, hp, hurt) { monster(g, PATH * T + 1, row * T + off, color, hp, hurt) }

function shot(g, from, to) {
  // gepunktete Flugbahn + Funke am Ziel
  const [x0, y0] = from, [x1, y1] = to
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))
  for (let i = 3; i < n * 0.8; i += 3) {
    const px = Math.round(x0 + ((x1 - x0) * i) / n), py = Math.round(y0 + ((y1 - y0) * i) / n)
    rect(g, px, py, 1, 1, '#ffd23f')
  }
  const px = Math.round(x0 + (x1 - x0) * 0.8), py = Math.round(y0 + (y1 - y0) * 0.8)
  rect(g, px - 1, py, 3, 1, '#fff0a0'); rect(g, px, py - 1, 1, 3, '#fff0a0'); rect(g, px, py, 1, 1, '#ffffff')
}

function select(g, c, r, rows) {
  // Reichweite: zwei Reihen nach oben und unten
  for (let rr = Math.max(0, r - rows); rr <= Math.min(ROWS - 1, r + rows); rr++) {
    g.fillStyle = 'rgba(255,210,63,0.16)'; g.fillRect(0, rr * T, COLS * T, T)
  }
  const x = c * T, y = r * T
  rect(g, x, y, T, 1, '#ffd23f'); rect(g, x, y + T - 1, T, 1, '#ffd23f')
  rect(g, x, y, 1, T, '#ffd23f'); rect(g, x + T - 1, y, 1, T, '#ffd23f')
}

// Ein Feld zeichnen. s = { owner, towers:[[c,r]], barriers:[r], mons:[[row,off,hp,hurt]], shots:[[ti,mi]], sel:[c,r], ghost }
function lane(s) {
  const cv = document.createElement('canvas')
  cv.width = COLS * T; cv.height = ROWS * T
  const g = cv.getContext('2d')
  const owner = P[s.owner], attacker = owner.foe
  floor(g, attacker)
  if (s.sel) select(g, s.sel[0], s.sel[1], 2)
  for (const r of s.barriers || []) barrier(g, r)
  const mons = (s.mons || []).map(([row, off, hp, hurt]) => ({ row, off, hp, hurt, cx: PATH * T + 6, cy: row * T + off + 5 }))
  const towers = (s.towers || []).map(([c, r]) => ({ c, r, cx: c * T + 6, cy: r * T + 6 }))
  // Rohre zielen auf das nächste Monster in Reichweite
  for (const t of towers) {
    const m = mons.filter((m) => Math.abs(m.row - t.r) <= 2).sort((a, b) => Math.abs(a.cy - t.cy) - Math.abs(b.cy - t.cy))[0]
    t.aim = m ? [m.cx - t.cx, m.cy - t.cy] : [0, 1]
    tower(g, t.c, t.r, owner.team, t.aim)
  }
  if (s.ghost) { g.globalAlpha = 0.55; tower(g, s.sel[0], s.sel[1], owner.team, [0, 1]); g.globalAlpha = 1 }
  for (const m of mons) monsterAt(g, m.row, m.off, P[attacker].mon, m.hp, m.hurt)
  for (const [ti, mi] of s.shots || []) shot(g, [towers[ti].cx, towers[ti].cy], [mons[mi].cx, mons[mi].cy])
  return cv
}

function monIcon(name, scale) {
  const cv = document.createElement('canvas'); cv.width = 10; cv.height = 11
  monster(cv.getContext('2d'), 0, 0, P[name].mon)
  cv.style.width = 10 * scale + 'px'; cv.style.height = 11 * scale + 'px'
  return cv
}
function towerIcon(team, scale) {
  const cv = document.createElement('canvas'); cv.width = 12; cv.height = 12
  tower(cv.getContext('2d'), 0, 0, team, [0, 1])
  cv.style.width = 12 * scale + 'px'; cv.style.height = 12 * scale + 'px'
  return cv
}
function barrierIcon(scale) {
  const cv = document.createElement('canvas'); cv.width = 12; cv.height = 12
  const g = cv.getContext('2d'); g.translate(-PATH * T, 0); barrier(g, 0)
  cv.style.width = 12 * scale + 'px'; cv.style.height = 12 * scale + 'px'
  return cv
}
function scaled(cv, s) { cv.style.width = cv.width * s + 'px'; cv.style.height = cv.height * s + 'px'; return cv }

// ---------- Spielstände ----------
const STATE = {
  Anna: { owner: 'Anna', towers: [[1, 3], [3, 5], [1, 7]], barriers: [8], mons: [[1, 2, 1], [4, 0, 0.5, true], [6, 1, 0.75]], shots: [[0, 1], [1, 2]] },
  Carla: { owner: 'Carla', towers: [[3, 2], [1, 6]], barriers: [4, 8], mons: [[2, 4, 0.25, true], [5, 0, 1], [9, -1, 1]], shots: [[0, 0]], exit: true },
  Ben: { owner: 'Ben', towers: [[1, 2], [3, 4], [1, 5], [3, 8]], barriers: [7], mons: [[3, 0, 0.5, true], [7, 2, 0.25]], shots: [[1, 0], [3, 1]] },
  Dirk: { owner: 'Dirk', towers: [[1, 4]], barriers: [3, 5], mons: [[0, 6, 1], [3, 1, 1], [6, 3, 0.5, true]], shots: [[0, 2]] },
}
const COINS = { Anna: 46, Carla: 12, Ben: 31, Dirk: 64 }
const BREAKS = { Anna: 2, Carla: 1, Ben: 1, Dirk: 3 }

const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild }
function stage(el, w, hh, unit, opts) {
  const c = drawStage(w, hh, opts); c.className = 'stage-canvas'
  c.style.width = w * unit + 'px'; c.style.height = hh * unit + 'px'; el.prepend(c)
}

function header(kicker, title) {
  return h(`<header class="hdr">
    <div class="logo"><span class="l1">FRIENDS</span><span class="l2">DUEL</span></div>
    <div class="hdr-center"><div class="kicker">${kicker}</div><div class="hdr-title">${title}</div></div>
    <div class="hdr-room px"><span>RAUM</span><b>KGUFW</b></div>
  </header>`)
}

function tvLane(name, { dim } = {}) {
  const p = P[name]
  const el = h(`<section class="td-lane ${p.team} ${dim ? 'dim' : ''}">
    <div class="td-plate px"><span class="td-name">${name.toUpperCase()}</span></div>
    <div class="td-field px"></div>
    <div class="td-foot">
      <span class="td-coins"><i></i>${COINS[name]}</span>
      <span class="td-breaks">DURCHBRÜCHE <em>${BREAKS[name]}</em></span>
    </div>
    <div class="td-vs">greift <b>${p.foe.toUpperCase()}</b> an</div>
  </section>`)
  el.querySelector('.td-plate').prepend(monIcon(name, 4))
  el.querySelector('.td-field').append(scaled(lane(STATE[name]), 6))
  if (STATE[name].exit && !dim) el.querySelector('.td-field').append(h(`<div class="td-pop">+1</div>`))
  return el
}

function tvCenter(end) {
  return h(`<section class="td-mid">
    <div class="td-score px">
      <div class="lbl">DURCHBRÜCHE</div>
      <div class="td-score-row"><b class="r">3</b><span>:</span><b class="b">4</b></div>
      <div class="td-score-teams"><span class="r">ROT</span><span class="b">BLAU</span></div>
    </div>
    ${end ? '' : `<div class="td-clock px"><div class="lbl">ZEIT</div><b>1:42</b><div class="segs">${'<i class="on"></i>'.repeat(10)}${'<i></i>'.repeat(7)}</div></div>`}
    <div class="td-legend px">
      <div class="td-leg"><span class="ic t"></span><div><b>KANONE</b><small>30 · trifft 2 Reihen</small></div></div>
      <div class="td-leg"><span class="ic s"></span><div><b>BARRIERE</b><small>10 · bremst einen Takt</small></div></div>
      <div class="td-leg"><span class="ic m"></span><div><b>MONSTER</b><small>5 · läuft zum Gegner</small></div></div>
    </div>
  </section>`)
}

function tv(end) {
  const tv = h(`<div class="tv td-tv"></div>`)
  stage(tv, 320, 180, 6, { horizon: 0.78 })
  tv.append(header('RUNDE 2 VON 4', 'TURMVERTEIDIGUNG'))
  const row = h(`<div class="td-row"></div>`)
  row.append(tvLane('Anna', { dim: end }), tvLane('Carla', { dim: end }))
  const mid = tvCenter(end)
  row.append(mid)
  row.append(tvLane('Ben', { dim: end }), tvLane('Dirk', { dim: end }))
  tv.append(row)
  const leg = mid.querySelector('.td-legend')
  leg.querySelector('.ic.t').append(towerIcon('red', 4))
  leg.querySelector('.ic.s').append(barrierIcon(4))
  const mi = leg.querySelector('.ic.m'); mi.append(monIcon('Anna', 2), monIcon('Carla', 2), monIcon('Ben', 2), monIcon('Dirk', 2))
  if (end) {
    BREAKS.Anna = 2
    tv.append(h(`<div class="td-end">
      <div class="td-end-card px">
        <div class="kicker">ZEIT IST UM</div>
        <div class="td-end-title">BLAU GEWINNT</div>
        <div class="td-end-score"><b class="r">3</b><span>:</span><b class="b">4</b></div>
        <div class="td-end-sub">Durchbrüche · <b>+20 PUNKTE</b> für Blau</div>
        <div class="td-end-best"><span>Meiste Durchbrüche:</span> <b>DIRK</b> mit 3 Monstern bei Carla</div>
      </div>
    </div>`))
    tv.querySelector('.td-end-best').prepend(monIcon('Dirk', 3))
  }
  return tv
}

// ---------- Handy ----------
function phone(mode) {
  const me = 'Anna'
  const ph = h(`<div class="ph td-ph"></div>`)
  stage(ph, 130, 282, 3, { horizon: 0.9, sunR: 30 })
  const build = mode === 'bauen'
  const coins = build ? 46 : 11
  const s = build
    ? { ...STATE.Anna, sel: [3, 2], ghost: true }
    : { ...STATE.Anna }
  const ui = h(`<div class="ph-ui">
    <div class="td-ph-top">
      <div class="ph-score px"><div class="r"><span>ROT</span><b>3</b></div><div class="b"><b>4</b><span>BLAU</span></div></div>
      <div class="td-ph-time px"><b>1:42</b></div>
    </div>
    <div class="td-ph-main">
      <div class="td-ph-field px"></div>
      <div class="td-ph-side">
        <div class="td-ph-coins px"><span>MÜNZEN</span><b><i></i>${coins}</b><small>+2 je Sek.</small></div>
        <div class="td-ph-foe">
          <span>BEI BEN</span>
          <div class="td-ph-mini px"></div>
          <small>${build ? '2 deiner Monster' : '5 deiner Monster'}</small>
        </div>
      </div>
    </div>
    <div class="td-ph-hint">${build ? 'Kanone rechts neben dem Weg bauen?' : '<b>+1 Monster</b> läuft zu Ben!'}</div>
    <div class="td-ph-btns">
      <button class="td-btn px ${build ? 'on' : ''}" data-k="t"><span class="ic"></span><b>KANONE</b><em>30</em></button>
      <button class="td-btn px" data-k="s"><span class="ic"></span><b>BARRIERE</b><em>10</em></button>
      <button class="td-btn px atk" data-k="m"><span class="ic"></span><b>MONSTER</b><em>5</em></button>
    </div>
    ${build ? `<div class="td-ph-confirm"><button class="px no">ABBRECHEN</button><button class="px yes">BAUEN · 30</button></div>` : ''}
  </div>`)
  ui.querySelector('.td-ph-field').append(scaled(lane(s), 4))
  // Ben's Feld: Annas pinke Monster laufen dort
  const benState = build
    ? STATE.Ben
    : { ...STATE.Ben, mons: [[0, 4, 1], [1, 6, 1], [3, 0, 0.5, true], [5, 2, 1], [7, 2, 0.25]], shots: [[1, 2], [3, 4]] }
  ui.querySelector('.td-ph-mini').append(scaled(lane(benState), 1.5))
  ui.querySelector('[data-k=t] .ic').append(towerIcon('red', 3))
  ui.querySelector('[data-k=s] .ic').append(barrierIcon(3))
  ui.querySelector('[data-k=m] .ic').append(monIcon(me, 3))
  ph.append(ui)
  return ph
}

const view = new URLSearchParams(location.search).get('view') || 'tv'
const root = document.getElementById('root')
root.append(view === 'tv' ? tv(false) : view === 'tv-ende' ? tv(true) : phone(view === 'handy-bauen' ? 'bauen' : 'angriff'))
})()
