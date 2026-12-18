// Entwürfe für sechs Minispiele im Pixel-Look. Spielfelder sind echte Low-Res-Canvas,
// mit image-rendering: pixelated hochskaliert.
;(function () {
const { drawSprite, drawStage } = window.Pixel
const INK = '#0b0716'

const PL = {
  Anna:  { team: 'red',  col: '#ff5fb0', a: { skin: 'LIGHT', hair: 'LONG', hairColour: 'BLOND', topColour: 'TEAL' } },
  Carla: { team: 'red',  col: '#ffa12e', a: { skin: 'TAN', hair: 'BUN', hairColour: 'DARK_BROWN', topColour: 'PURPLE', extras: ['GLASSES'] } },
  Ben:   { team: 'blue', col: '#4be36b', a: { skin: 'BEIGE', hair: 'CAP', hairColour: 'BROWN', topColour: 'ORANGE' } },
  Dirk:  { team: 'blue', col: '#b77bff', a: { skin: 'DEEP', hair: 'AFRO', hairColour: 'BLACK', topColour: 'GOLD', extras: ['BEARD'] } },
}
const NAMES = Object.keys(PL)
const fig = (n, px, mood) => drawSprite(PL[n].a, PL[n].team.toUpperCase(), mood, px)

const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild }
function rect(g, x, y, w, hh, c) { g.fillStyle = c; g.fillRect(x, y, w, hh) }
function canvas(w, hh, scale) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = hh
  cv.style.width = w * scale + 'px'; cv.style.height = hh * scale + 'px'
  return [cv, cv.getContext('2d')]
}
function mix(hex, f) {
  const n = parseInt(hex.slice(1), 16)
  const ch = [n >> 16, (n >> 8) & 255, n & 255].map((c) => Math.max(0, Math.min(255, Math.round(f > 0 ? c + (255 - c) * f : c * (1 + f)))))
  return '#' + ch.map((c) => c.toString(16).padStart(2, '0')).join('')
}
function stage(el, w, hh, unit, opts) {
  const c = drawStage(w, hh, opts); c.className = 'stage-canvas'
  c.style.width = w * unit + 'px'; c.style.height = hh * unit + 'px'; el.prepend(c)
}
function tvFrame(title, kicker = 'MINISPIEL · RUNDE 3 VON 6') {
  const tv = h(`<div class="tv"></div>`)
  stage(tv, 320, 180, 6, { horizon: 0.8 })
  tv.append(h(`<header class="hdr">
    <div class="logo"><span class="l1">FRIENDS</span><span class="l2">DUEL</span></div>
    <div class="hdr-center"><div class="kicker">${kicker}</div><div class="hdr-title">${title}</div></div>
    <div class="hdr-room px"><span>RAUM</span><b>KGUFW</b></div>
  </header>`))
  return tv
}
function phFrame(me = 'Anna', score = ['ROT', 120, 'BLAU', 95]) {
  const ph = h(`<div class="ph"></div>`)
  stage(ph, 130, 282, 3, { horizon: 0.9, sunR: 30 })
  const ui = h(`<div class="mg-ph">
    <div class="ph-top"><div class="ph-score px"><div class="r"><span>${score[0]}</span><b>${score[1]}</b></div><div class="b"><span>${score[2]}</span><b>${score[3]}</b></div></div>
    <button class="ph-icon px"><i></i><i></i><i></i></button></div>
  </div>`)
  ph.append(ui)
  return [ph, ui]
}
function teamList(rows) {
  const l = h(`<div class="mg-list"></div>`)
  for (const [n, val, cls = ''] of rows) {
    const r = h(`<div class="mg-row px ${PL[n].team} ${cls}"><span class="nm">${n.toUpperCase()}</span><span class="val">${val}</span></div>`)
    r.prepend(fig(n, 3, cls.includes('win') ? 'happy' : undefined)); l.append(r)
  }
  return l
}

// ================= 1. Tipp-Rennen =================
function rennenTrack(scale, highlight) {
  const W = 260, LH = 26
  const [cv, g] = canvas(W, LH * 4, scale)
  const pos = { Anna: 0.71, Carla: 0.52, Ben: 0.78, Dirk: 0.44 }
  NAMES.forEach((n, i) => {
    const y = i * LH
    rect(g, 0, y, W, LH, i % 2 ? '#1b1240' : '#20164b')
    for (let x = 0; x < W; x += 8) rect(g, x, y + LH - 2, 4, 1, '#3d2d7a')
    rect(g, 0, y, W, 1, INK)
    if (n === highlight) { rect(g, 0, y + 1, 2, LH - 1, '#ffd23f') }
    // Staubspur
    const x = Math.round(8 + pos[n] * (W - 40))
    for (let k = 1; k < 6; k++) rect(g, x - k * 5, y + 20 + (k % 2), 2, 2, mix(PL[n].col, -0.2 - k * 0.08))
    rect(g, x, y + 9, 8, 8, INK); rect(g, x + 1, y + 10, 6, 6, PL[n].col); rect(g, x + 1, y + 10, 6, 1, mix(PL[n].col, 0.5))
  })
  // Ziel: Schachbrett
  for (let y = 0; y < LH * 4; y += 3) for (let k = 0; k < 2; k++) rect(g, W - 14 + k * 3, y, 3, 3, ((y / 3 + k) % 2) ? '#f4f0ff' : INK)
  return [cv, pos, LH, W]
}
function rennenTV() {
  const tv = tvFrame('TIPP-RENNEN')
  const main = h(`<div class="mg-main" style="flex-direction:column;gap:28px"></div>`)
  const box = h(`<div class="mg-field px" style="align-self:center;position:relative"></div>`)
  const [cv, pos, LH, W] = rennenTrack(6)
  box.append(cv)
  NAMES.forEach((n, i) => {
    const f = fig(n, 5, n === 'Ben' ? 'happy' : undefined)
    f.style.position = 'absolute'; f.style.left = (8 + pos[n] * (W - 40)) * 6 - 16 + 'px'; f.style.top = i * LH * 6 + 18 + 'px'
    box.append(f)
    const tag = h(`<div style="position:absolute;left:14px;top:${i * LH * 6 + 18}px;font-family:var(--display);font-size:18px;text-shadow:3px 3px 0 var(--ink)" class="${PL[n].team === 'red' ? 'r' : 'b'}">${n.toUpperCase()}</div>`)
    box.append(tag)
  })
  main.append(box)
  main.append(h(`<div style="display:flex;justify-content:center;gap:40px">
    <div class="mg-box px mg-note">Tippen, so schnell du kannst · <b>Ziel bei 120 Tipps</b></div>
    <div class="mg-box px mg-note">ZEIT <span class="y" style="font-family:var(--display);font-size:30px">0:06</span></div>
    <div class="mg-box px mg-note">Team-Staffel: <b>erst Anna, dann Carla</b></div>
  </div>`))
  tv.append(main)
  return tv
}
function rennenPhone() {
  const [ph, ui] = phFrame()
  ui.append(h(`<div class="mg-ph-title">TIPP-RENNEN</div>`))
  const tr = h(`<div class="mg-field px" style="align-self:center"></div>`)
  tr.append(rennenTrack(1.35, 'Anna')[0]); ui.append(tr)
  ui.append(h(`<div class="mg-grid2"><div class="mg-stat px"><span>Tipps</span><b>85/120</b></div><div class="mg-stat px"><span>Platz</span><b>2.</b></div></div>`))
  ui.append(h(`<button class="mg-btn huge px">TIPP!</button>`))
  ui.append(h(`<div class="mg-box px mg-ph-txt"><small>Mit beiden Daumen abwechselnd geht's am schnellsten</small></div>`))
  return ph
}

// ================= 2. Heiße Kartoffel =================
function potato(scale, hot) {
  const rows = [
    '....kkkkk...',
    '..kkYYYYYkk.',
    '.kYYyYYYYYYk',
    'kYYYYYYyYYYk',
    'kYyYYYYYYYdk',
    'kYYYYyYYYddk',
    '.kYYYYYYddk.',
    '..kkddddkk..',
    '....kkkk....',
  ]
  const [cv, g] = canvas(12, 9, scale)
  const pal = { k: INK, Y: hot ? '#ff8a3d' : '#e0a24a', y: hot ? '#ffd23f' : '#b97a2a', d: hot ? '#c2410c' : '#8a5a1a' }
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (pal[ch]) rect(g, x, y, 1, 1, pal[ch]) }))
  return cv
}
function kartoffelTV() {
  const tv = tvFrame('HEISSE KARTOFFEL')
  const main = h(`<div class="mg-main" style="flex-direction:column;align-items:center;gap:34px"></div>`)
  const row = h(`<div style="display:flex;gap:110px;align-items:flex-end;margin-top:60px"></div>`)
  NAMES.forEach((n) => {
    const col = h(`<div style="display:flex;flex-direction:column;align-items:center;gap:18px;position:relative"></div>`)
    if (n === 'Ben') {
      const p = potato(10, true); col.append(p)
      col.append(h(`<div class="blink" style="position:absolute;top:-56px;font-family:var(--display);font-size:22px;color:var(--yellow);text-shadow:3px 3px 0 var(--ink)">HEISS!</div>`))
    } else col.append(h(`<div style="height:90px"></div>`))
    col.append(fig(n, 9, n === 'Ben' ? undefined : 'happy'))
    col.append(h(`<div class="mg-row px ${PL[n].team}" style="padding:8px 18px"><span class="nm">${n.toUpperCase()}</span></div>`))
    row.append(col)
  })
  main.append(row)
  main.append(h(`<div class="mg-box px mg-gold mg-note" style="font-size:34px">Ben muss <b>8× tippen</b>, dann darf er sie weiterwerfen · <span class="y">wer sie hält, wenn sie platzt, verliert 20 Punkte</span></div>`))
  main.append(h(`<div class="mg-box px mg-note">Die Zündschnur ist geheim: zwischen 20 und 45 Sekunden</div>`))
  tv.append(main)
  return tv
}
function kartoffelPhone() {
  const [ph, ui] = phFrame('Ben')
  ui.append(h(`<div class="mg-ph-title blink">DU HAST DIE KARTOFFEL!</div>`))
  const p = h(`<div style="display:flex;justify-content:center"></div>`); p.append(potato(14, true)); ui.append(p)
  ui.append(h(`<div class="mg-ph-txt">Erst abkühlen: 8× tippen<small>dann einen Gegner wählen</small></div>`))
  ui.append(h(`<div class="mg-bar px"><i style="width:62%"></i></div>`))
  ui.append(h(`<button class="mg-btn go px" style="height:110px;--bg:var(--pink);--hi:#ff8fc8;--lo:#8a0f4a;color:var(--white);text-shadow:3px 3px 0 var(--ink)">TIPP! 5/8</button>`))
  const grid = h(`<div class="mg-grid2" style="opacity:.45"></div>`)
  for (const n of ['Anna', 'Carla']) { const b = h(`<button class="mg-pick px red"><b>AN ${n.toUpperCase()}</b></button>`); b.prepend(fig(n, 2)); grid.append(b) }
  ui.append(grid)
  return ph
}

// ================= 3. Stapelturm =================
function tower(scale, blocks, moving, team, cut) {
  const W = 60, H = 110
  const [cv, g] = canvas(W, H, scale)
  for (let y = 0; y < H; y++) rect(g, 0, y, W, 1, y < 70 ? '#120a2e' : '#1a0f3d')
  for (let i = 0; i < 12; i++) rect(g, (i * 17) % W, (i * 29) % 60, 1, 1, '#4a3a8a')
  rect(g, 0, H - 4, W, 4, '#3a2a5a'); rect(g, 0, H - 4, W, 1, '#5c4688')
  const [c1, c2, c3] = team === 'red' ? ['#ff3b4f', '#ff8a96', '#8a0f24'] : ['#2fa8ff', '#9ad8ff', '#0b3d8a']
  const bh = 6
  blocks.forEach(([x, w], i) => {
    const y = H - 4 - (i + 1) * bh
    rect(g, x, y, w, bh, INK); rect(g, x + 1, y + 1, w - 2, bh - 2, i % 2 ? c1 : mix(c1, -0.15)); rect(g, x + 1, y + 1, w - 2, 1, c2); rect(g, x + 1, y + bh - 2, w - 2, 1, c3)
  })
  if (moving) {
    const [x, w] = moving, y = H - 4 - (blocks.length + 1) * bh - 8
    rect(g, x, y, w, bh, INK); rect(g, x + 1, y + 1, w - 2, bh - 2, '#ffd23f'); rect(g, x + 1, y + 1, w - 2, 1, '#fff0a0')
    for (let k = 0; k < 3; k++) rect(g, x - 4 - k * 3, y + 2, 2, 1, '#ffd23f')
  }
  if (cut) { const [x, w, i] = cut, y = H - 4 - (i + 1) * bh + 6; rect(g, x, y, w, bh - 1, '#6d6699'); rect(g, x, y, w, 1, INK) }
  return cv
}
const RED_T = [[14, 32], [15, 31], [17, 29], [17, 29], [18, 27], [18, 27], [20, 25], [20, 24], [21, 23], [22, 21], [22, 21]]
const BLUE_T = [[14, 32], [12, 32], [12, 31], [13, 28], [13, 28], [14, 25], [14, 25], [16, 21], [16, 20]]
function turmTV() {
  const tv = tvFrame('STAPELTURM')
  const main = h(`<div class="mg-main" style="justify-content:center;align-items:flex-start;gap:60px"></div>`)
  const mk = (team, blocks, mv, label, hgt, who) => {
    const col = h(`<div class="mg-col" style="align-items:center"></div>`)
    col.append(h(`<div class="mg-row px ${team}" style="width:420px"><span class="nm">${label}</span><span class="val">${hgt}</span></div>`))
    const f = h(`<div class="mg-field px"></div>`); f.append(tower(7, blocks, mv, team)); col.append(f)
    col.append(h(`<div class="mg-box px mg-note">am Zug: <b>${who}</b></div>`))
    return col
  }
  main.append(mk('red', RED_T, [8, 21], 'ROT', '11 STEINE', 'ANNA'))
  main.append(h(`<div class="mg-col" style="width:420px;margin-top:120px">
    <div class="mg-box px mg-gold" style="text-align:center"><div class="lbl">NOCH</div><div class="mg-big" style="font-size:64px">0:38</div></div>
    <div class="mg-box px mg-note">Der Stein pendelt hin und her. <b>Tippen</b> lässt ihn fallen, was übersteht, wird abgeschnitten.</div>
    <div class="mg-box px mg-note">Im Team baut jeder reihum einen Stein. <b>Höchster Turm gewinnt.</b></div>
  </div>`))
  main.append(mk('blue', BLUE_T, null, 'BLAU', '9 STEINE', 'DIRK'))
  tv.append(main)
  return tv
}
function turmPhone() {
  const [ph, ui] = phFrame()
  ui.append(h(`<div class="mg-ph-title">STAPELTURM · DU BIST DRAN</div>`))
  const f = h(`<div class="mg-field px" style="align-self:center"></div>`); f.append(tower(4.4, RED_T, [8, 21], 'red')); ui.append(f)
  ui.append(h(`<button class="mg-btn go px">FALLEN LASSEN</button>`))
  return ph
}

// ================= 4. Farbfolge =================
const PADS = [['#ff3b4f', '#ff8a96', '#8a0f24'], ['#2fa8ff', '#9ad8ff', '#0b3d8a'], ['#3ee07a', '#a6f5c3', '#157a3a'], ['#ffd23f', '#fff0a0', '#c48a12']]
function padStyle(i, lit) {
  const [c, hi, lo] = PADS[i]
  return `--bg:${lit ? hi : c};--hi:${lit ? '#fff' : hi};--lo:${lo};${lit ? '--c:#fff;' : 'opacity:.8;'}`
}
function farbTV() {
  const tv = tvFrame('FARBFOLGE')
  const main = h(`<div class="mg-main" style="justify-content:center;gap:80px;align-items:center"></div>`)
  const pads = h(`<div class="mg-pads" style="grid-template-columns:260px 260px;gap:30px"></div>`)
  for (let i = 0; i < 4; i++) pads.append(h(`<div class="px" style="height:260px;${padStyle(i, i === 2)}"></div>`))
  const left = h(`<div class="mg-col" style="align-items:center;gap:30px"></div>`)
  left.append(h(`<div class="mg-box px mg-gold" style="text-align:center;width:560px"><div class="lbl">FOLGE</div><div class="mg-big" style="font-size:56px">7 FARBEN</div><div class="mg-note">Gut zusehen ... Farbe 5 von 7</div></div>`), pads)
  main.append(left)
  const right = h(`<div class="mg-col" style="width:560px"></div>`)
  right.append(h(`<div class="lbl" style="font-size:34px">NOCH DABEI</div>`))
  right.append(teamList([['Anna', '✓ 6'], ['Ben', '✓ 6'], ['Dirk', '✓ 6'], ['Carla', 'RAUS BEI 5', 'out']]))
  right.append(h(`<div class="mg-box px mg-note">Jede Runde kommt eine Farbe dazu. Wer sich vertippt, ist raus. <b>Das Team des letzten Spielers gewinnt.</b></div>`))
  main.append(right)
  tv.append(main)
  return tv
}
function farbPhone() {
  const [ph, ui] = phFrame()
  ui.append(h(`<div class="mg-ph-title">FARBFOLGE · DEIN ZUG</div>`))
  ui.append(h(`<div class="mg-ph-txt">Tippe die Folge nach<small>4 von 7 richtig</small></div>`))
  ui.append(h(`<div style="display:flex;gap:6px;justify-content:center">${PADS.slice(0, 4).concat(PADS.slice(0, 3)).map(([c], i) => `<i style="width:30px;height:16px;background:${i < 4 ? c : '#2a1f55'};box-shadow:0 0 0 3px var(--ink)"></i>`).join('')}</div>`))
  const pads = h(`<div class="mg-pads"></div>`)
  for (let i = 0; i < 4; i++) pads.append(h(`<button class="mg-pad px" style="${padStyle(i, i === 3)}"></button>`))
  ui.append(pads)
  ui.append(h(`<div class="mg-box px mg-ph-txt"><small>Die Farben leuchten auch auf dem Handy, wenn du online spielst</small></div>`))
  return ph
}

// ================= 5. Blind-Stoppuhr =================
function digits(txt, size, col = 'var(--yellow)') {
  return `<div style="font-family:var(--display);font-size:${size}px;color:${col};text-shadow:8px 8px 0 var(--ink);letter-spacing:4px">${txt}</div>`
}
function stoppTV() {
  const tv = tvFrame('BLIND-STOPPUHR')
  const main = h(`<div class="mg-main" style="justify-content:center;gap:70px;align-items:center"></div>`)
  main.append(h(`<div class="mg-col" style="align-items:center;gap:30px">
    <div class="mg-box px mg-gold" style="text-align:center;padding:30px 50px"><div class="lbl">ZIEL</div>${digits('10,00 s', 90)}</div>
    <div class="mg-box px mg-note" style="text-align:center">Die Uhr läuft 3 Sekunden sichtbar, dann <b>blind</b>.<br>Drücke STOPP genau bei 10,00 Sekunden.</div>
  </div>`))
  const res = h(`<div class="mg-col" style="width:620px"></div>`)
  res.append(h(`<div class="lbl" style="font-size:34px">AUFLÖSUNG</div>`))
  res.append(teamList([['Dirk', '9,94 s', 'win'], ['Anna', '10,12 s'], ['Ben', '10,31 s'], ['Carla', '11,05 s']]))
  res.querySelector('.mg-row').append(h(`<span class="tag">+0,06</span>`))
  res.append(h(`<div class="mg-box px mg-note">Bester Spieler: <b>DIRK</b> · Team Blau <span class="g">+15</span>, Summe der Abweichungen entscheidet</div>`))
  main.append(res)
  tv.append(main)
  return tv
}
function stoppPhone() {
  const [ph, ui] = phFrame()
  ui.append(h(`<div class="mg-ph-title">BLIND-STOPPUHR</div>`))
  ui.append(h(`<div class="mg-box px mg-gold" style="text-align:center;padding:16px"><div class="lbl" style="font-size:20px">ZIEL 10,00 S</div>${digits('??,??', 44)}</div>`))
  ui.append(h(`<div class="mg-ph-txt">Die Uhr ist jetzt blind<small>zähl leise mit ...</small></div>`))
  ui.append(h(`<button class="mg-btn huge px" style="height:330px;--bg:var(--red);--hi:var(--red-hi);--lo:var(--red-lo)">STOPP</button>`))
  return ph
}

// ================= 6. Pixel-Schlangen =================
const SNAKES = {
  Anna: [[6, 4], [7, 4], [8, 4], [9, 4], [9, 5], [9, 6], [10, 6], [11, 6], [12, 6]],
  Carla: [[30, 14], [30, 15], [30, 16], [29, 16], [28, 16], [27, 16]],
  Ben: [[20, 8], [19, 8], [18, 8], [17, 8], [16, 8], [16, 9], [16, 10], [16, 11], [15, 11], [14, 11], [13, 11]],
  Dirk: [[8, 17], [9, 17], [10, 17], [11, 17], [12, 17], [12, 16], [12, 15]],
}
const COINS = [[24, 5], [4, 12], [22, 15], [33, 3], [18, 18]]
function snakeField(scale) {
  const C = 36, R = 20, T = 6
  const [cv, g] = canvas(C * T, R * T, scale)
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) rect(g, c * T, r * T, T, T, (r + c) % 2 ? '#1b1240' : '#20164b')
  for (const [c, r] of COINS) { rect(g, c * T + 1, r * T + 1, 4, 4, INK); rect(g, c * T + 2, r * T + 2, 2, 2, '#ffd23f') }
  for (const n of NAMES) {
    const col = PL[n].col
    SNAKES[n].forEach(([c, r], i) => {
      rect(g, c * T, r * T, T, T, INK)
      rect(g, c * T + 1, r * T + 1, T - 2, T - 2, i === 0 ? mix(col, 0.4) : (i % 2 ? col : mix(col, -0.2)))
      if (i === 0) { rect(g, c * T + 2, r * T + 2, 1, 1, INK); rect(g, c * T + 3, r * T + 3, 1, 1, INK) }
    })
  }
  return cv
}
function schlangenTV() {
  const tv = tvFrame('PIXEL-SCHLANGEN')
  const main = h(`<div class="mg-main" style="gap:40px"></div>`)
  const f = h(`<div class="mg-field px"></div>`); f.append(snakeField(6)); main.append(f)
  const side = h(`<div class="mg-col" style="flex:1"></div>`)
  side.append(h(`<div class="mg-box px mg-gold" style="text-align:center"><div class="lbl">ZEIT</div><div class="mg-big" style="font-size:48px">1:12</div></div>`))
  side.append(teamList([['Ben', 'LÄNGE 11'], ['Anna', 'LÄNGE 9'], ['Dirk', 'LÄNGE 7'], ['Carla', 'LÄNGE 6']]))
  side.append(h(`<div class="mg-box px mg-note">Münzen fressen macht länger. Wer gegen Wand oder Schlange fährt, <b>startet kurz neu</b>.</div>`))
  main.append(side)
  tv.append(main)
  return tv
}
function schlangenPhone() {
  const [ph, ui] = phFrame()
  ui.append(h(`<div class="mg-ph-title">PIXEL-SCHLANGEN</div>`))
  ui.append(h(`<div class="mg-grid2"><div class="mg-stat px"><span>Deine Farbe</span><b style="color:${PL.Anna.col}">PINK</b></div><div class="mg-stat px"><span>Länge</span><b>9</b></div></div>`))
  const f = h(`<div class="mg-field px" style="align-self:center"></div>`); f.append(snakeField(1.6)); ui.append(f)
  ui.append(h(`<div class="mg-dpad">
    <span></span><button class="mg-btn px">▲</button><span></span>
    <button class="mg-btn px">◀</button><span></span><button class="mg-btn px on">▶</button>
    <span></span><button class="mg-btn px">▼</button><span></span>
  </div>`))
  ui.append(h(`<div class="mg-box px mg-ph-txt"><small>Auf dem Sofa schaust du auf den Fernseher; das kleine Feld ist für online</small></div>`))
  return ph
}

const VIEWS = {
  rennen: [rennenTV, rennenPhone], kartoffel: [kartoffelTV, kartoffelPhone], turm: [turmTV, turmPhone],
  farbfolge: [farbTV, farbPhone], stoppuhr: [stoppTV, stoppPhone], schlangen: [schlangenTV, schlangenPhone],
}
const q = new URLSearchParams(location.search)
const [tvFn, phFn] = VIEWS[q.get('game') || 'rennen']
document.getElementById('root').append(q.get('view') === 'phone' ? phFn() : tvFn())
})()
