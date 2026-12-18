// Pixel-Sprites und Pixel-Bühne, alles auf einem echten Low-Res-Canvas gezeichnet
// und mit image-rendering: pixelated hochskaliert.
;(function () {

const PAL = {
  O: '#0b0716', E: '#0b0716', M: '#7a2133', W: '#ffffff',
  P: '#2b2d55', B: '#0b0716', G: '#0b0716', L: '#1b2b4a',
}
const SKIN = { LIGHT: ['#ffd9b8', '#e9b48f'], BEIGE: ['#f2c49b', '#d39f74'], TAN: ['#d69a6a', '#b47a4e'], BROWN: ['#a8683f', '#86502e'], DEEP: ['#6e4126', '#55301b'], PORCELAIN: ['#ffe8d9', '#efc9b1'] }
const HAIRC = { BROWN: '#7a4a24', DARK_BROWN: '#3e2414', BLOND: '#f3cf5a', GREY: '#b9b6c9', PINK: '#ff7fbf', BLACK: '#1d1626', RED: '#d9542b' }
const TOPC = { NAVY: '#3249a8', PURPLE: '#8a4be0', ORANGE: '#ff8a1f', TEAL: '#1fbfa8', WHITE: '#e8e6f5', GOLD: '#ffc21f', GREEN: '#3ec05a' }
const TEAMC = { RED: ['#ff3b4f', '#b8182c'], BLUE: ['#2fa8ff', '#0f5fa6'] }

const BASE = [
  '................',
  '.....OOOOOO.....',
  '....OSSSSSSO....',
  '...OSSSSSSSSO...',
  '...OSSSSSSSSO...',
  '...OSESSSSESO...',
  '...OsSSSSSSsO...',
  '...OSSSMMSSSO...',
  '....OsSSSSsO....',
  '.....OOSSOO.....',
  '....OKKKKKKO....',
  '...OTKKKKKKTO...',
  '..OTTTTkKTTTTO..',
  '..OTTTTkKtTTTO..',
  '.OSOTTTTTTTTOSO.',
  '.OSOTTTTTTTTOSO.',
  '.OOOTTTTTTTTOOO.',
  '...OPPPPPPPPO...',
  '...OPPPOOPPPO...',
  '...OPPO..OPPO...',
  '...OPPO..OPPO...',
  '..OBBBO..OBBBO..',
  '..OOOOO..OOOOO..',
  '................',
]
const HAPPY = { 7: '...OSSMMMMSSO...', 14: 'OSO.TTTTTTTT.OSO', 15: 'OSOOTTTTTTTTOOSO', 16: '.OOOTTTTTTTTOOO.', 13: 'OS.TTTTkKtTTT.SO', 12: 'OS.TTTTkKTTTT.SO', 11: 'OSOTKKKKKKKKTOSO' }
const HAIR = {
  SHORT: { 1: '....OOOOOOOO....', 2: '...OHHHHHHHHO...', 3: '...OHHHHHHHHO...', 4: '...OHSSSSSSHO...' },
  LONG: { 1: '....OOOOOOOO....', 2: '...OHHHHHHHHO...', 3: '..OHHHHHHHHHHO..', 4: '..OHHSSSSSSHHO..', 5: '..OHSESSSSESHO..', 6: '..OHsSSSSSSsHO..', 7: '..OHSSSMMSSSHO..', 8: '..OHHsSSSSsHHO..', 9: '...OHOOSSOOHO...' },
  AFRO: { 0: '...OOOOOOOOOO...', 1: '..OHHHHHHHHHHO..', 2: '.OHHHHHHHHHHHHO.', 3: '.OHHHHHHHHHHHHO.', 4: '.OHHHSSSSSSHHHO.', 5: '..OOSESSSSESOO..' },
  BUN: { 0: '......OOOO......', 1: '.....OHHHHO.....', 2: '...OOHHHHHHOO...', 3: '...OHHHHHHHHO...', 4: '...OHSSSSSSHO...' },
  CAP: { 1: '....OOOOOOOO....', 2: '...OCCCCCCCCO...', 3: '...OCCCCCCCCOOOO', 4: '...OHHCCCCCCCCCO', 5: '...OSESSSSESOOO.' },
  TOP_HAT: { 0: '.....OOOOOO.....' },
}
const HAT_ROWS = ['....OOOOOOOO....', '....OHHHHHHO....', '....OHHHHHHO....', '....OCCCCCCO....', '..OOOOOOOOOOOO..']
const EXTRA = {
  GLASSES: { 4: '...OOOOOOOOOO...', 5: '...OOEOOOOEOO...', 6: '...OOOOSSOOOO...' },
  SUNGLASSES: { 5: '...OOOOOOOOOO...', 6: '...OsOO..OOsO...' },
  BEARD: { 7: '...OHHHMMHHHO...', 8: '....OHHHHHHO....', 9: '.....OOHHOO.....' },
}

function overlay(grid, rows) {
  for (const [i, row] of Object.entries(rows)) {
    const base = grid[+i].split('')
    row.padEnd(16, '.').slice(0, 16).split('').forEach((ch, x) => { if (ch !== '.') base[x] = ch })
    grid[+i] = base.join('')
  }
}

function spriteGrid(a, mood) {
  let grid = BASE.slice()
  if (mood === 'happy') overlay(grid, HAPPY)
  if (HAIR[a.hair]) overlay(grid, HAIR[a.hair])
  for (const e of a.extras || []) overlay(grid, EXTRA[e])
  if (a.hair === 'TOP_HAT') {
    // Zylinder: Figur um 4 Zeilen nach unten, Hut obendrauf
    grid = [...HAT_ROWS, ...grid.slice(1, 20)]
    overlay(grid, { 5: '...OHHHHHHHHO...' })
  }
  return grid
}

function drawSprite(a, team, mood, px) {
  const grid = spriteGrid(a, mood)
  const c = document.createElement('canvas')
  c.width = 16; c.height = grid.length
  const g = c.getContext('2d')
  const [skin, skinShade] = SKIN[a.skin]
  const top = TOPC[a.topColour]
  const [team1, team2] = TEAMC[team]
  const map = { ...PAL, S: skin, s: skinShade, H: HAIRC[a.hairColour], T: top, t: shade(top), K: team1, k: team2, C: a.hair === 'TOP_HAT' ? '#3a2a72' : top }
  if (a.extras?.includes('SUNGLASSES')) map.O = PAL.O
  grid.forEach((row, y) => row.split('').forEach((ch, x) => {
    if (ch === '.') return
    g.fillStyle = map[ch] || '#f0f'
    g.fillRect(x, y, 1, 1)
  }))
  c.className = 'sprite'
  c.style.width = 16 * px + 'px'
  c.style.height = grid.length * px + 'px'
  return c
}

function shade(hex) {
  const n = parseInt(hex.slice(1), 16)
  const f = (v) => Math.max(0, Math.round(v * 0.72))
  return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join('')
}

// ---------- Bühne ----------
function rng(seed) { return () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) }

function plot(g, x, y, col) { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), 1, 1) }
function line(g, x0, y0, x1, y1, col) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1)
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1
  let err = dx + dy
  for (;;) {
    plot(g, x0, y0, col)
    if (x0 === x1 && y0 === y1) break
    const e2 = 2 * err
    if (e2 >= dy) { err += dy; x0 += sx }
    if (e2 <= dx) { err += dx; y0 += sy }
  }
}

function drawStage(w, h, opts = {}) {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  const g = c.getContext('2d')
  const R = rng(7)
  const horizon = Math.round(h * (opts.horizon ?? 0.64))
  // Himmel in harten Farbbändern mit Dither-Kante
  const bands = ['#0b0620', '#120a2e', '#1a0f3d', '#26124d', '#36165c', '#4a1a66']
  const bh = Math.ceil(horizon / bands.length)
  bands.forEach((col, i) => {
    g.fillStyle = col; g.fillRect(0, i * bh, w, bh)
    if (i > 0) for (let x = 0; x < w; x++) if (x % 2 === 0) plot(g, x, i * bh, bands[i - 1])
    if (i > 0) for (let x = 0; x < w; x++) if (x % 4 === 1) plot(g, x, i * bh + 1, bands[i - 1])
  })
  // Sterne
  for (let i = 0; i < w * horizon / 160; i++) {
    const x = Math.floor(R() * w), y = Math.floor(R() * (horizon - 20)); if (y < horizon * 0.3 && x > w * 0.25 && x < w * 0.75) continue
    const col = R() < 0.15 ? '#ffd23f' : R() < 0.3 ? '#9ad8ff' : '#e8e2ff'
    plot(g, x, y, col)
    if (R() < 0.08) { plot(g, x - 1, y, '#6b5aa8'); plot(g, x + 1, y, '#6b5aa8'); plot(g, x, y - 1, '#6b5aa8'); plot(g, x, y + 1, '#6b5aa8') }
  }
  // Retro-Sonne mit Streifen
  if (opts.sun !== false) {
    const cx = Math.round(w / 2), r = Math.round(opts.sunR ?? h * 0.2), cy = horizon - Math.round(r * 0.25)
    const sunCols = ['#ffe15a', '#ffc23f', '#ff9a3f', '#ff6a5a', '#ff3f86']
    for (let y = cy - r; y < horizon; y++) {
      const t = (y - (cy - r)) / (2 * r)
      const gap = y > cy - r * 0.2 && ((y - cy) % 5 + 5) % 5 < Math.min(3, 1 + Math.floor((y - cy + r * 0.2) / 8))
      if (gap) continue
      const half = Math.floor(Math.sqrt(Math.max(0, r * r - (y - cy) * (y - cy))))
      g.fillStyle = sunCols[Math.min(sunCols.length - 1, Math.floor(t * sunCols.length * 1.15))]
      g.fillRect(cx - half, y, half * 2, 1)
    }
  }
  // Skyline links und rechts
  const sky = (x0, x1) => {
    let x = x0
    while (x < x1) {
      const bw = 6 + Math.floor(R() * 12), bhgt = 10 + Math.floor(R() * (h * 0.22))
      g.fillStyle = R() < 0.5 ? '#160c30' : '#1d1040'
      g.fillRect(x, horizon - bhgt, bw, bhgt)
      for (let wy = horizon - bhgt + 3; wy < horizon - 2; wy += 3)
        for (let wx = x + 2; wx < x + bw - 1; wx += 3) if (R() < 0.3) plot(g, wx, wy, R() < 0.7 ? '#ffd23f' : '#ff8ad0')
      x += bw + Math.floor(R() * 3)
    }
  }
  sky(0, Math.round(w * 0.3)); sky(Math.round(w * 0.7), w)
  // Boden mit Gitter, links rot, rechts blau, Mitte gold
  g.fillStyle = '#0a0618'; g.fillRect(0, horizon, w, h - horizon)
  for (let x = 0; x < w; x++) plot(g, x, horizon, '#ff2f8e')
  const vx = w / 2
  for (let k = 1; k < 30; k++) {
    const y = horizon + Math.round(k * k * 0.35 + k * 1.2)
    if (y >= h) break
    for (let x = 0; x < w; x++) {
      const col = x < w * 0.38 ? '#7a1830' : x > w * 0.62 ? '#123f7a' : '#6b4a12'
      plot(g, x, y, col)
    }
  }
  for (let i = -14; i <= 14; i++) {
    const col = i < -3 ? '#a82040' : i > 3 ? '#1f63b8' : '#b8862a'
    line(g, vx + i * 4, horizon, vx + i * w * 0.09, h + 4, col)
  }
  return c
}

window.Pixel = { drawSprite, drawStage }
})()
