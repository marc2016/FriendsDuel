// Entwurf Turmverteidigung (#4): Spielfelder als echtes Low-Res-Canvas (12 px je Platz),
// mit image-rendering: pixelated hochskaliert. Weg in der mittleren Spalte von oben nach unten.
;(function () {
const { drawStage } = window.Pixel
const T = 12, ROWS = 14
let COLS = 7, GATE = 3 // je Feld gesetzt: Einzelfeld 7 breit, Teamfeld 15 breit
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
    rect(g, x, y, T, T, (r + c) % 2 ? '#1b1240' : '#20164b')
    rect(g, x, y, T, 1, '#2a1f5c'); rect(g, x, y, 1, T, '#2a1f5c')
    if ((r * 7 + c * 3) % 5 === 0) rect(g, x + 4 + (r % 3), y + 6, 1, 1, '#3d2d7a')
  }
  // Tor oben, in der Farbe des Angreifers
  const pc = P[attacker].mon
  rect(g, GATE * T + 1, 0, T - 2, 4, INK)
  rect(g, GATE * T + 2, 1, T - 4, 2, mix(pc, -0.45))
  rect(g, GATE * T + 3, 1, T - 6, 1, pc)
  // Ziel unten
  for (let i = 0; i < T; i += 2) rect(g, GATE * T + i, ROWS * T - 2, 1, 2, i % 4 ? '#ffd23f' : INK)
}

// Kürzester Weg vom Tor oben zum Ziel unten (vier Richtungen), null wenn zugebaut
function route(blocked) {
  const key = (c, r) => r * COLS + c
  const prev = new Map([[key(GATE, 0), null]]), q = [[GATE, 0]]
  while (q.length) {
    const [c, r] = q.shift()
    if (c === GATE && r === ROWS - 1) {
      const out = []; let k = key(c, r)
      while (k !== null) { out.unshift([k % COLS, Math.floor(k / COLS)]); k = prev.get(k) }
      return out
    }
    for (const [dc, dr] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {
      const nc = c + dc, nr = r + dr
      if (nc < 0 || nr < 0 || nc >= COLS || nr >= ROWS || blocked.has(key(nc, nr)) || prev.has(key(nc, nr))) continue
      prev.set(key(nc, nr), key(c, r)); q.push([nc, nr])
    }
  }
  return null
}
function trail(g, path, col) {
  for (const [c, r] of path) rect(g, c * T + 5, r * T + 5, 2, 2, col)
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

function barrier(g, c, r) {
  const x = c * T, y = r * T
  rect(g, x + 1, y + 1, 10, 10, INK)
  for (let yy = 0; yy < 8; yy++) for (let xx = 0; xx < 8; xx++)
    rect(g, x + 2 + xx, y + 2 + yy, 1, 1, Math.floor((xx + yy) / 2) % 2 ? '#3a2410' : '#ffb21f')
  rect(g, x + 2, y + 2, 8, 1, '#fff0a0'); rect(g, x + 2, y + 2, 1, 8, '#ffe07a')
  rect(g, x + 2, y + 9, 8, 1, '#8a5a0a')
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

function frame(g, c, r, col) {
  const x = c * T, y = r * T
  rect(g, x, y, T, 1, col); rect(g, x, y + T - 1, T, 1, col); rect(g, x, y, 1, T, col); rect(g, x + T - 1, y, 1, T, col)
}

// Ein Feld zeichnen. s = { owner, map: [Zeilen aus . T #], mons: [[Anteil am Weg, hp, hurt]], build: { kind, c, r } }
function lane(s) {
  COLS = s.map[0].length; GATE = Math.floor(COLS / 2)
  const cv = document.createElement('canvas')
  cv.width = COLS * T; cv.height = ROWS * T
  const g = cv.getContext('2d')
  const owner = s.team ? { team: s.team, foe: s.attackers[0] } : P[s.owner], attacker = owner.foe, mc = s.team ? '#a49cd6' : P[attacker].mon
  floor(g, attacker)
  const blocked = new Set(), towers = [], walls = []
  s.map.forEach((row, r) => [...row].forEach((ch, c) => {
    if (ch === 'T') towers.push({ c, r, cx: c * T + 6, cy: r * T + 6 })
    if (ch === '#') walls.push([c, r])
    if (ch !== '.') blocked.add(r * COLS + c)
  }))
  const path = route(blocked)
  let after = null
  if (s.build) {
    const b = new Set(blocked); b.add(s.build.r * COLS + s.build.c)
    after = route(b)
    s.info = { before: path.length, after: after && after.length }
    trail(g, path, 'rgba(255,255,255,0.18)')
    if (after) trail(g, after, '#ffd23f')
  } else {
    trail(g, path, mix(mc, -0.35))
  }
  for (const [c, r] of walls) barrier(g, c, r)
  const mons = (s.mons || []).map(([f, hp, hurt, who]) => {
    const [c, r] = path[Math.min(path.length - 1, Math.round(f * (path.length - 1)))]
    return { c, r, hp, hurt, col: who ? P[who].mon : P[attacker].mon, cx: c * T + 6, cy: r * T + 6 }
  })
  const shots = []
  for (const t of towers) {
    const m = mons.filter((m) => Math.max(Math.abs(m.r - t.r), Math.abs(m.c - t.c)) <= 2)
      .sort((a, b) => Math.hypot(a.cx - t.cx, a.cy - t.cy) - Math.hypot(b.cx - t.cx, b.cy - t.cy))[0]
    tower(g, t.c, t.r, owner.team, m ? [m.cx - t.cx, m.cy - t.cy] : [0, 1])
    if (m) { shots.push([t, m]); m.hurt = true }
  }
  if (s.build) {
    const { kind, c, r } = s.build
    if (kind === 'T') for (let rr = r - 2; rr <= r + 2; rr++) for (let cc = c - 2; cc <= c + 2; cc++)
      if (rr >= 0 && cc >= 0 && rr < ROWS && cc < COLS) { g.fillStyle = 'rgba(255,210,63,0.10)'; g.fillRect(cc * T, rr * T, T, T) }
    g.globalAlpha = 0.6
    kind === 'T' ? tower(g, c, r, owner.team, [0, 1]) : barrier(g, c, r)
    g.globalAlpha = 1
    frame(g, c, r, after ? '#ffd23f' : '#ff3b4f')
    if (!after) { // rotes Kreuz: hier würde alles zugebaut
      for (let i = 2; i < 10; i++) { rect(g, c * T + i, r * T + i, 1, 1, '#ff3b4f'); rect(g, c * T + 11 - i, r * T + i, 1, 1, '#ff3b4f') }
    }
  }
  for (const m of mons) monster(g, m.c * T + 1, m.r * T + 1, m.col, m.hp, m.hurt)
  for (const [c, r, who] of s.cursors || []) { frame(g, c, r, P[who].mon); g.globalAlpha = 0.5; barrier(g, c, r); g.globalAlpha = 1 }
  for (const [t, m] of shots) shot(g, [t.cx, t.cy], [m.cx, m.cy])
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
  const g = cv.getContext('2d'); barrier(g, 0, 0)
  cv.style.width = 12 * scale + 'px'; cv.style.height = 12 * scale + 'px'
  return cv
}
function scaled(cv, s) { cv.style.width = cv.width * s + 'px'; cv.style.height = cv.height * s + 'px'; return cv }

// ---------- Spielstände ----------
const STATE = {
  Anna: { owner: 'Anna', map: [
    '.......', '..T....', '####T#.', '.......', '.T....T', '.#####T', '.......',
    'T...T..', '#####.#', '.......', '.T.#...', '...#.T.', '.......', '.......'],
    mons: [[0.12, 1], [0.38, 0.5], [0.62, 0.75], [0.9, 0.25]] },
  Carla: { owner: 'Carla', map: [
    '.......', '.......', '.T...T.', '..#.#..', '.......', '...T...', '..#.#..',
    '.......', '.T...T.', '.......', '..###..', '.......', '.......', '.......'],
    mons: [[0.25, 0.25], [0.55, 1], [0.96, 1]], exit: true },
  Ben: { owner: 'Ben', map: [
    '.......', '.T...T.', '.#####T', '....T..', 'T......', '######.', '.......',
    '.######', '......T', '#####.#', '...T...', '.......', '.T...T.', '.......'],
    mons: [[0.2, 0.5], [0.66, 0.25]] },
  Dirk: { owner: 'Dirk', map: [
    '.......', '.......', '.......', '..T....', '.......', '...#...', '.......',
    '.......', '....T..', '.......', '.......', '.......', '.......', '.......'],
    mons: [[0.05, 1], [0.3, 1], [0.55, 0.5]] },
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
  el.querySelector('.td-field').append(scaled(lane(STATE[name]), 4))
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
      <div class="td-leg"><span class="ic t"></span><div><b>KANONE</b><small>30 · trifft 2 Felder weit</small></div></div>
      <div class="td-leg"><span class="ic s"></span><div><b>BARRIERE</b><small>10 · Mauer, Monster laufen drumherum</small></div></div>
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
const BUILD_OK = { kind: '#', c: 4, r: 11 }
function phone(mode) {
  const me = 'Anna'
  const ph = h(`<div class="ph td-ph"></div>`)
  stage(ph, 130, 282, 3, { horizon: 0.9, sunR: 30 })
  const build = mode !== 'angriff'
  const coins = build ? 46 : 11
  const s = mode === 'bauen' ? { ...STATE.Anna, mons: [], build: BUILD_OK }
    : mode === 'gesperrt' ? { ...STATE.Anna, mons: [], build: { kind: '#', c: 6, r: 2 } }
    : { ...STATE.Anna }
  const field = scaled(lane(s), 3)
  const grow = s.info && s.info.after ? s.info.after - s.info.before : 0
  const hint = mode === 'bauen' ? `Barriere hier: Weg <b class="ok">+${grow} Felder</b>`
    : mode === 'gesperrt' ? `<b class="no">Hier nicht:</b> Weg wäre zu`
    : '<b>+1 Monster</b> läuft zu Ben!'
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
    <div class="td-ph-hint">${hint}</div>
    <div class="td-ph-btns">
      <button class="td-btn px" data-k="t"><span class="ic"></span><b>KANONE</b><em>30</em></button>
      <button class="td-btn px ${build ? 'on' : ''}" data-k="s"><span class="ic"></span><b>BARRIERE</b><em>10</em></button>
      <button class="td-btn px atk" data-k="m"><span class="ic"></span><b>MONSTER</b><em>5</em></button>
    </div>
    ${build ? `<div class="td-ph-confirm"><button class="px no">ABBRECHEN</button><button class="px yes ${mode === 'gesperrt' ? 'off' : ''}">BAUEN · 10</button></div>` : ''}
  </div>`)
  ui.querySelector('.td-ph-field').append(field)
  const benState = build ? STATE.Ben : { ...STATE.Ben, mons: [[0.03, 1], [0.1, 1], [0.2, 0.5], [0.45, 1], [0.66, 0.25]] }
  ui.querySelector('.td-ph-mini').append(scaled(lane(benState), 1))
  ui.querySelector('[data-k=t] .ic').append(towerIcon('red', 3))
  ui.querySelector('[data-k=s] .ic').append(barrierIcon(3))
  ui.querySelector('[data-k=m] .ic').append(monIcon(me, 3))
  ph.append(ui)
  return ph
}

const TEAM = {
  red: { team: 'red', attackers: ['Ben', 'Dirk'], map: [
    '...............', '..T.....T...T..', '##############.', '...............', '.T...T...T...T.', '.##############', '...............',
    '..T...T...T....', '############.##', '...............', '...T.......T...', '..#####.#####..', '......T........', '...............'],
    mons: [[0.04, 1, 0, 'Ben'], [0.1, 1, 0, 'Dirk'], [0.22, 0.5, 0, 'Ben'], [0.4, 1, 0, 'Dirk'], [0.55, 0.25, 0, 'Dirk'], [0.78, 0.75, 0, 'Ben']],
    cursors: [[9, 9, 'Anna'], [4, 12, 'Carla']] },
  blue: { team: 'blue', attackers: ['Anna', 'Carla'], map: [
    '...............', '...............', '...T...#...T...', '.....###.......', '...............', '..T.........T..', '....#######....',
    '...............', '.T....T...T....', '...............', '...###...###...', '...............', '....T.....T....', '...............'],
    mons: [[0.08, 1, 0, 'Anna'], [0.3, 0.5, 0, 'Carla'], [0.45, 1, 0, 'Anna'], [0.7, 1, 0, 'Carla'], [0.92, 0.25, 0, 'Anna']],
    cursors: [[12, 3, 'Ben']] },
}
function tvTeam() {
  const tv = h(`<div class="tv td-tv"></div>`)
  stage(tv, 320, 180, 6, { horizon: 0.78 })
  tv.append(header('RUNDE 2 VON 4 · TEAMFELD', 'TURMVERTEIDIGUNG'))
  const row = h(`<div class="td-row"></div>`)
  for (const [team, names] of [['red', ['Anna', 'Carla']], ['blue', ['Ben', 'Dirk']]]) {
    const el = h(`<section class="td-lane td-team ${team}">
      <div class="td-plate px"><span class="td-name">TEAM ${team === 'red' ? 'ROT' : 'BLAU'}</span><span class="td-who"></span></div>
      <div class="td-field px"></div>
      <div class="td-foot"><span class="td-coins"><i></i>${team === 'red' ? 58 : 95}<small>Teamkasse</small></span>
        <span class="td-breaks">DURCHBRÜCHE <em>${team === 'red' ? 3 : 4}</em></span></div>
    </section>`)
    const who = el.querySelector('.td-who')
    for (const n of names) { const w = h(`<span class="td-mem">${n.toUpperCase()}</span>`); w.prepend(monIcon(n, 3)); who.append(w) }
    el.querySelector('.td-field').append(scaled(lane(TEAM[team]), 4))
    row.append(el)
    if (team === 'red') {
      const mid = tvCenter(false); row.append(mid)
      const leg = mid.querySelector('.td-legend')
      leg.querySelector('.ic.t').append(towerIcon('red', 4))
      leg.querySelector('.ic.s').append(barrierIcon(4))
      leg.querySelector('.ic.m').append(monIcon('Anna', 2), monIcon('Carla', 2), monIcon('Ben', 2), monIcon('Dirk', 2))
    }
  }
  tv.append(row)
  return tv
}

const view = new URLSearchParams(location.search).get('view') || 'tv'
const root = document.getElementById('root')
root.append(view === 'tv-team' ? tvTeam() : view === 'tv' ? tv(false) : view === 'tv-ende' ? tv(true) : phone(view.replace('handy-', '')))
})()
