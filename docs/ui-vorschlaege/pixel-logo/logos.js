// Pixel-Logo-Entwürfe für FriendsDuel (Issue #71). Jede Idee malt Zellen auf ein Raster;
// gezeigt wird das Raster ohne Glättung vergrößert.
const C = {
  ink: '#0b0716', shadow: 'rgba(0,0,0,0.55)',
  gold: '#ffd23f', goldHi: '#fff3a8', goldLo: '#c48a12',
  red: '#ff3b4f', redHi: '#ff8a96', redLo: '#8a0f24',
  blue: '#2fa8ff', blueHi: '#9ad8ff', blueLo: '#0b3d8a',
  pink: '#ff2f8e', white: '#f4f0ff', grey: '#a49cd6', dim: '#5a3d16',
}

// ---------- Raster ----------
function grid(w, h) {
  const cells = Array.from({ length: h }, () => Array(w).fill(null))
  return {
    w, h, cells,
    set(x, y, c) { if (x >= 0 && y >= 0 && x < w && y < h && c) cells[y][x] = c },
    get(x, y) { return x >= 0 && y >= 0 && x < w && y < h ? cells[y][x] : null },
    rect(x, y, rw, rh, c) { for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) this.set(x + i, y + j, c) },
  }
}
// Maske aus einer Funktion (x, y) -> bool
function mask(w, h, inside) {
  const m = []
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (inside(x, y)) m.push([x, y])
  return m
}
function dilate(m) {
  const key = new Set(m.map(([x, y]) => x + ',' + y)); const out = [...m]
  for (const [x, y] of m) for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
    const k = (x + dx) + ',' + (y + dy); if (!key.has(k)) { key.add(k); out.push([x + dx, y + dy]) }
  }
  return out
}
function paint(g, m, c) { for (const [x, y] of m) g.set(x, y, typeof c === 'function' ? c(x, y) : c) }
// Form mit schwarzer Kontur
function shape(g, m, fill) { paint(g, dilate(m), C.ink); paint(g, m, fill) }
// Harter Schatten: alles Gemalte um (dx, dy) versetzt, darunter gelegt
function withShadow(g, dx, dy) {
  const s = grid(g.w + dx, g.h + dy)
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g.cells[y][x]) s.set(x + dx, y + dy, C.shadow)
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g.cells[y][x]) s.set(x, y, g.cells[y][x])
  return s
}
// SVG-Pfad (Koordinaten des heutigen Wappens) aufs Raster bringen
const probe = document.createElement('canvas').getContext('2d')
function fromPath(d, w, h, unit, ox = 0, oy = 0) {
  const p = new Path2D(d)
  return mask(w, h, (x, y) => probe.isPointInPath(p, (x + 0.5) * unit + ox, (y + 0.5) * unit + oy))
}

// ---------- Pixelschrift ----------
const FONT5 = { // 5×7
  F: ['11111','10000','10000','11110','10000','10000','10000'],
  R: ['11110','10001','10001','11110','10100','10010','10001'],
  I: ['111','010','010','010','010','010','111'],
  E: ['11111','10000','10000','11110','10000','10000','11111'],
  N: ['10001','11001','11001','10101','10011','10011','10001'],
  D: ['11110','10001','10001','10001','10001','10001','11110'],
  S: ['01111','10000','10000','01110','00001','00001','11110'],
  U: ['10001','10001','10001','10001','10001','10001','01110'],
  L: ['10000','10000','10000','10000','10000','10000','11111'],
  V: ['10001','10001','10001','10001','01010','01010','00100'],
}
const FONT4 = { // 4×5 für Banner
  F: ['1111','1000','1110','1000','1000'],
  R: ['1110','1001','1110','1010','1001'],
  I: ['111','010','010','010','111'],
  E: ['1111','1000','1110','1000','1111'],
  N: ['1001','1101','1011','1001','1001'],
  D: ['1110','1001','1001','1001','1110'],
  S: ['0111','1000','0110','0001','1110'],
  U: ['1001','1001','1001','1001','0110'],
  L: ['1000','1000','1000','1000','1111'],
}
// Text als Maske; bold = jede Spalte doppelt breit (2-Pixel-Striche), scale = Blockgröße
function textMask(text, font, { bold = false, scale = 1, gap = 1 } = {}) {
  const m = []; let cx = 0
  for (const ch of text) {
    const rows = font[ch]; const wd = rows[0].length
    rows.forEach((row, y) => [...row].forEach((b, x) => {
      if (b !== '1') return
      for (const bx of bold ? [0, 1] : [0])
        for (let sy = 0; sy < scale; sy++) for (let sx = 0; sx < scale; sx++)
          m.push([cx + (x + bx) * scale + sx, y * scale + sy])
    }))
    cx += (wd + (bold ? 1 : 0) + gap) * scale
  }
  const width = cx - gap * scale
  return { m, width, height: font[text[0]].length * scale }
}
const at = (m, ox, oy) => m.map(([x, y]) => [x + ox, y + oy])
const textWidth = (t, f, o) => textMask(t, f, o).width

// Pixel-Stern (keine Rundungen): Kreuz mit Stufen
const STAR7 = ['0001000','0001000','0011100','1111111','0011100','0110110','0100010']
const STAR5 = ['00100','01110','11111','01110','01010']
function star(g, rows, ox, oy, fill = C.gold) {
  const m = []; rows.forEach((r, y) => [...r].forEach((b, x) => b === '1' && m.push([ox + x, oy + y])))
  shape(g, m, fill)
}

// ---------- Idee A: Pixel-Wappen ----------
// Das heutige Wappen, Form für Form auf ein 64er-Raster gebracht.
function ideeA(compact = false) {
  const U = 200 / 60, W = 64, DY = 0, H = (compact ? 67 : 70) + DY, OX = -(W * U - 200) / 2
  const g = grid(W, H)
  const P = (d) => fromPath(d, W, H, U, OX, -DY * U)
  const outer = P('M28 48 Q100 34 172 48 L170 124 Q164 178 100 218 Q36 178 30 124 Z')
  const inner = new Set(P('M38 58 Q100 46 162 58 L160 123 Q155 170 100 205 Q45 170 40 123 Z').map(([x, y]) => x + ',' + y))
  const mid = W / 2
  shape(g, outer, C.gold)
  paint(g, outer.filter(([x, y]) => inner.has(x + ',' + y)), (x, y) =>
    Math.abs(x + 0.5 - mid) < 2 ? C.gold : x < mid ? (x + y < 34 ? C.redHi : C.red) : (y < 14 && x < 44 ? C.blueHi : C.blue))
  // Medaille: achteckig statt rund
  const cx = mid, cy = Math.round(118 / U) + DY
  const oct = (r) => mask(W, H, (x, y) => { const dx = Math.abs(x + 0.5 - cx), dy = Math.abs(y + 0.5 - cy); return dx <= r && dy <= r && dx + dy <= r * 1.42 })
  shape(g, oct(10.5), C.gold)
  paint(g, oct(7.5), C.ink)
  const vs = textMask('VS', FONT5, { bold: true, gap: 1 })
  paint(g, at(vs.m, Math.round(cx - vs.width / 2), Math.round(cy - 3.5)), C.gold)
  if (!compact) {
    // Banner mit Schwalbenschwanz in Stufen
    const by = Math.round(168 / U) + DY, bh = 11
    const banner = mask(W, H, (x, y) => {
      if (y < by || y >= by + bh) return false
      const notch = Math.max(0, 4 - Math.abs(y - (by + bh / 2 - 0.5)) - 0.5)
      return x >= 1 + notch && x <= W - 2 - notch
    })
    shape(g, banner, (x, y) => y === by ? C.goldHi : y === by + bh - 1 ? C.goldLo : C.gold)
    const t = textMask('FRIENDSDUEL', FONT4, { gap: 1 })
    paint(g, at(t.m, Math.round(mid - t.width / 2), by + 3), C.ink)
  }
  // Große Fünfzack-Sterne wie im heutigen Wappen, aufs Raster gebracht
  const bigStar = (sx, sy, size) => {
    const pts = Array.from({ length: 10 }, (_, k) => {
      const r = k % 2 === 0 ? size : size * 0.5, a = (Math.PI / 5) * k - Math.PI / 2
      return [sx + r * Math.cos(a), sy + r * Math.sin(a)]
    })
    const path = new Path2D('M' + pts.map((q) => q.join(' ')).join('L') + 'Z')
    const m = mask(W, H, (x, y) => probe.isPointInPath(path, x + 0.5, y + 0.5))
    shape(g, m, (x, y) => y < sy - size * 0.2 ? C.goldHi : y > sy + size * 0.35 ? C.goldLo : C.gold)
  }
  bigStar(14, 16, 7.5)
  bigStar(W - 14, 16, 7.5)
  bigStar(mid, 11, 10)
  return withShadow(g, 2, 2)
}

// ---------- Idee B: Arcade-Schriftzug ----------
// Wie in den Pixel-Mockups: FRIENDS klein in Weiß, DUEL groß in Gold mit Pink- und Tintenschatten.
function ideeB(compact = false) {
  if (compact) {
    const g = grid(34, 24)
    const t = textMask('FD', FONT5, { bold: true, scale: 2, gap: 1 })
    paint(g, at(t.m, 4, 6), C.pink)
    paint(g, at(t.m, 2, 4), C.ink)
    shape(g, at(t.m, 1, 3), C.gold)
    star(g, STAR5, 27, 0)
    return g
  }
  const big = textMask('DUEL', FONT5, { bold: true, scale: 3, gap: 1 })
  const small = textMask('FRIENDS', FONT5, { bold: true, gap: 1 })
  const W = big.width + 12, H = 46
  const g = grid(W, H)
  const sx = Math.round((W - small.width) / 2) - 1
  paint(g, at(small.m, sx + 2, 8), C.ink)
  shape(g, at(small.m, sx, 6), C.white)
  const bx = 3, by = 19
  paint(g, at(big.m, bx + 4, by + 4), C.ink)
  paint(g, at(big.m, bx + 2, by + 2), C.pink)
  shape(g, at(big.m, bx, by), (x, y) => (y - by) < 6 ? C.goldHi : (y - by) > 15 ? C.goldLo : C.gold)
  // Team-Balken rot | gold | blau
  const half = Math.floor((W - 8) / 2)
  g.rect(3, 0, half - 1, 2, C.red); g.rect(3 + half - 1, 0, 3, 2, C.gold); g.rect(3 + half + 2, 0, W - 8 - half - 1, 2, C.blue)
  star(g, STAR5, 0, 6); star(g, STAR5, W - 6, 6)
  return g
}

// ---------- Idee C: Versus-Plakette ----------
// Rot gegen Blau: zwei Schilder stoßen in der Mitte aneinander, dazwischen ein goldenes VS.
function ideeC(compact = false) {
  const W = compact ? 30 : 106, H = compact ? 32 : 40
  const g = grid(W, H)
  const mid = W / 2
  if (!compact) {
    const top = 10, h = 20
    const plate = mask(W, H, (x, y) => y >= top && y < top + h && x >= 1 && x < W - 1)
    shape(g, plate, (x, y) => {
      // Trennkante in Zweierstufen schräg durch die Mitte
      const left = x < mid + Math.floor((y - top) / 2) - 5
      if (y === top) return left ? C.redHi : C.blueHi
      if (y === top + h - 1) return left ? C.redLo : C.blueLo
      return left ? C.red : C.blue
    })
    const f = textMask('FRIENDS', FONT4, { gap: 1 })
    paint(g, at(f.m, 6, top + 8), C.ink); paint(g, at(f.m, 5, top + 7), C.white)
    const d = textMask('DUEL', FONT4, { gap: 1 })
    paint(g, at(d.m, W - 5 - d.width + 1, top + 8), C.ink); paint(g, at(d.m, W - 5 - d.width, top + 7), C.white)
  }
  // Rautenförmiges Abzeichen mit VS
  const cx = Math.round(mid), cy = Math.round(H / 2)
  const R = compact ? 13 : 11
  const diamond = mask(W, H, (x, y) => Math.abs(x + 0.5 - cx) + Math.abs(y + 0.5 - cy) * 1.2 <= R)
  shape(g, diamond, (x, y) => y < cy - 5 ? C.goldHi : y > cy + 5 ? C.goldLo : C.gold)
  const vs = textMask('VS', FONT5, { bold: true, gap: 1 })
  const vx = Math.round(cx - vs.width / 2), vy = Math.round(cy - vs.height / 2)
  paint(g, at(vs.m, vx + 1, vy + 1), C.pink)
  paint(g, at(vs.m, vx, vy), C.ink)
  return withShadow(g, 2, 2)
}

// ---------- Idee D: Arcade-Leuchtschild ----------
// Schild wie über einem Spielautomaten, Rand aus eckigen Lämpchen, die im Takt wandern.
function ideeD(compact = false, phase = 0) {
  const W = compact ? 40 : 76, H = compact ? 28 : 44
  const g = grid(W, H)
  const box = mask(W, H, (x, y) => x >= 1 && y >= 1 && x < W - 1 && y < H - 1)
  shape(g, box, (x, y) => (x <= 3 || y <= 3 || x >= W - 4 || y >= H - 4) ? '#2a1d5e' : '#140c30')
  // Lämpchen 2×2 auf dem Rand
  let i = 0
  const lamp = (x, y) => { g.rect(x, y, 2, 2, (i++ + phase) % 3 === 0 ? C.dim : C.gold); }
  for (let x = 2; x < W - 3; x += 4) lamp(x, 2)
  for (let y = 6; y < H - 3; y += 4) lamp(W - 4, y)
  for (let x = W - 4 - 4; x >= 2; x -= 4) lamp(x, H - 4)
  for (let y = H - 4 - 4; y >= 6; y -= 4) lamp(2, y)
  if (compact) {
    const t = textMask('FD', FONT5, { bold: true, scale: 2, gap: 1 })
    const x = Math.round((W - t.width) / 2)
    paint(g, at(t.m, x + 1, 7), C.pink); paint(g, at(t.m, x, 6), C.gold)
    return withShadow(g, 2, 2)
  }
  const f = textMask('FRIENDS', FONT5, { bold: true, gap: 1 })
  const fx = Math.round((W - f.width) / 2)
  paint(g, at(f.m, fx + 1, 10), C.redLo); paint(g, at(f.m, fx, 9), C.red)
  const d = textMask('DUEL', FONT5, { bold: true, scale: 2, gap: 1 })
  const dx = Math.round((W - d.width) / 2)
  paint(g, at(d.m, dx + 1, 21), C.blueLo); paint(g, at(d.m, dx, 20), C.blue)
  star(g, STAR5, 7, 20); star(g, STAR5, W - 12, 20)
  return withShadow(g, 2, 2)
}

// ---------- Darstellung ----------
function draw(g, px) {
  const cv = document.createElement('canvas'); cv.width = g.w * px; cv.height = g.h * px
  const ctx = cv.getContext('2d')
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    const c = g.cells[y][x]; if (!c) continue
    ctx.fillStyle = c; ctx.fillRect(x * px, y * px, px, px)
  }
  return cv
}
function fit(g, maxW, maxH) { return Math.max(1, Math.floor(Math.min(maxW / g.w, maxH / g.h))) }

const IDEEN = [
  { id: 'a', name: 'A · Pixel-Wappen', info: 'Das heutige Wappen auf 64er-Raster: Stufen statt Kurven, achteckige VS-Medaille', make: ideeA },
  { id: 'b', name: 'B · Arcade-Schriftzug', info: 'Reines Schrift-Logo wie in den Pixel-Mockups, Teamfarben als Balken', make: ideeB },
  { id: 'c', name: 'C · Versus-Plakette', info: 'Rot gegen Blau mit Treppenkante, goldenes VS-Abzeichen in der Mitte', make: ideeC },
  { id: 'd', name: 'D · Leuchtschild', info: 'Schild wie über einem Spielautomaten, Lämpchen wandern im Takt', make: ideeD },
]

const only = new URLSearchParams(location.search).get('idee')
for (const idee of IDEEN.filter((i) => !only || i.id === only)) {
  const panel = document.createElement('section'); panel.className = 'panel'; panel.id = 'idee-' + idee.id
  panel.innerHTML = `<h2>${idee.name}</h2><p>${idee.info}</p><div class="main"></div><div class="side"></div>`
  const full = idee.make(false)
  panel.querySelector('.main').append(draw(full, fit(full, 520, 460)))
  const side = panel.querySelector('.side')
  const compact = idee.make(true)
  const b1 = document.createElement('div'); b1.className = 'box'; b1.style.height = '250px'
  b1.append(draw(compact, fit(compact, 200, 180))); b1.insertAdjacentHTML('beforeend', '<span>kompakt (Site-Admin)</span>')
  const b2 = document.createElement('div'); b2.className = 'box'; b2.style.height = '190px'
  const bar = document.createElement('div'); bar.className = 'bar'
  bar.append(draw(full, Math.max(1, Math.floor(56 / full.h)))); bar.insertAdjacentHTML('beforeend', '<span>RUNDE 2</span>')
  b2.append(bar); b2.insertAdjacentHTML('beforeend', '<span>klein (TV-Kopfzeile)</span>')
  side.append(b1, b2)
  document.body.append(panel)
}
