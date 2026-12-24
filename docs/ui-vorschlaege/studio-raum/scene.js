// Mockup: das Fernsehstudio als Raum mit Tiefe. Eine Welt von 620 × 180 Pixeln: links die
// Talkshow-Ecke mit Sesseln, rechts der Spielbereich, vorne das Publikum. Gezeichnet wird in
// Ebenen von hinten nach vorne, damit Leute hinter und vor den Möbeln laufen können.
// Studio.paint(ctx, { camX, width, t }) zeichnet einen Ausschnitt; t ist die Zeit in Sekunden.
const Studio = (() => {
  const W = 620
  const H = 180
  const HORIZON = 112
  const WALL = ['#0b0620', '#100828', '#150a30', '#1a0c38', '#1f0e40', '#241048']
  const C = {
    steel: '#5a5070', darkSteel: '#3a3050', casing: '#2a2440', bulb: '#ffd23f', bright: '#fff4c0',
    led: '#120830', ledLit: '#2a1a6a', gold: '#ffd23f', red: '#ff3f5a', redDark: '#7a1830',
    blue: '#3f8aff', blueDark: '#123f7a', velvet: '#8a2a5a', velvetDark: '#5a1a3a',
    wood: '#6b4a2a', woodDark: '#4a3018', floorA: '#1a1030', floorB: '#221640', ink: '#05030c',
    skin: ['#f2c29a', '#d79a6a', '#a8714a', '#ffd9b8'], white: '#f4f0ff', green: '#3fffb0',
  }
  const FONT = {
    A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110',
    E: '111100110100111', F: '111100110100100', G: '011100101101011', I: '111010010010111',
    L: '100100100100111', N: '110101101101101', O: '010101101101010', P: '110101110100100',
    R: '110101110101101', S: '011100010001110', T: '111010010010010', U: '101101101101111',
    W: '101101101111101', Z: '111001010100111', H: '101101111101101', M: '101111111101101',
    K: '101101110101101', Ä: '101010101111101', ' ': '000000000000000', '!': '010010010000010',
    0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110',
    4: '101101111001001', 5: '111100110001110', 6: '011100111101111', 7: '111001010010010',
    8: '111101111101111', 9: '111101111001110', ':': '000010000010000',
  }

  function make(ctx, camX, camY = 0, k = 1) {
    const rect = (x, y, w, h, c) => {
      ctx.fillStyle = c
      ctx.fillRect(Math.round((x - camX) * k), Math.round((y - camY) * k), Math.round(w * k), Math.round(h * k))
    }
    const text = (s, x, y, c, size = 1) => {
      let cx = x
      for (const ch of s) {
        const g = FONT[ch] || FONT[' ']
        for (let i = 0; i < 15; i++) if (g[i] === '1') rect(cx + (i % 3) * size, y + Math.floor(i / 3) * size, size, size, c)
        cx += 4 * size
      }
    }
    const width = (s, size = 1) => s.length * 4 * size - size
    const poly = (points, c) => {
      ctx.fillStyle = c
      ctx.beginPath()
      points.forEach(([x, y], i) => (i ? ctx.lineTo((x - camX) * k, (y - camY) * k) : ctx.moveTo((x - camX) * k, (y - camY) * k)))
      ctx.fill()
    }
    // A real player figure of the app, 32 × 44 on its own grid, drawn at twice the studio's
    // resolution, centred on x with its feet on y. flip mirrors it.
    const avatar = (name, x, y, mood = 'normal', flip = false) => {
      const runs = (typeof FIGURES !== 'undefined' ? FIGURES : require('./figures.js'))[name][mood]
      const a = k / 2
      const sx = Math.round((x - camX) * k - 16 * a)
      const sy = Math.round((y - camY) * k - 44 * a)
      for (const [rx, ry, rw, rh, fill] of runs) {
        ctx.fillStyle = fill
        ctx.fillRect(sx + (flip ? 32 - rx - rw : rx) * a, sy + ry * a, rw * a, rh * a)
      }
    }
    return { rect, text, width, poly, avatar }
  }

  // A person, 8 × 20 pixels at size 1, feet at (x, y). pose: walk | stand | sit | clap | back.
  function person(p, x, y, o, t = 0) {
    const s = o.size || 1
    const r = (dx, dy, w, h, c) => p.rect(x + dx * s, y - 20 * s + dy * s, w * s, h * s, c)
    const skin = o.skin || C.skin[0]
    const flip = o.facing === 'left'
    if (o.pose === 'back') {
      r(1, 0, 6, 6, o.hair)
      r(2, 0, 4, 1, 'rgba(255, 236, 170, 0.35)')
      r(0, 6, 8, 8, o.shirt)
      if (o.clap && Math.floor(t * 4) % 2 === 0) { r(-1, -2, 2, 8, o.shirt); r(7, -2, 2, 8, o.shirt); r(-1, -3, 2, 2, skin); r(7, -3, 2, 2, skin) }
      return
    }
    r(1, 0, 6, 2, o.hair)
    r(1, 2, 6, 4, skin)
    r(0, 1, 1, 3, o.hair)
    r(7, 1, 1, 3, o.hair)
    const eye = flip ? 1 : 2
    r(eye, 3, 1, 1, C.ink)
    r(eye + 3, 3, 1, 1, C.ink)
    if (o.smile) r(3, 5, 2, 1, '#a0304a')
    r(0, 6, 8, 7, o.shirt)
    if (o.tie) r(3, 6, 2, 5, o.tie)
    if (o.headset) { r(0, 2, 1, 2, C.ink); r(-1, 3, 1, 1, C.ink) }
    if (o.pose === 'clap') {
      const up = Math.floor(t * 4 + (o.phase || 0)) % 2 === 0
      r(-1, up ? 2 : 4, 2, 5, o.shirt); r(7, up ? 2 : 4, 2, 5, o.shirt)
      r(up ? 1 : 0, up ? 1 : 3, 2, 2, skin); r(up ? 5 : 6, up ? 1 : 3, 2, 2, skin)
    } else if (o.card) {
      r(-1, 7, 2, 5, o.shirt); r(7, 7, 2, 3, o.shirt); r(flip ? -3 : 8, 7, 3, 4, C.white)
    } else {
      r(-1, 7, 1, 5, o.shirt); r(8, 7, 1, 5, o.shirt); r(-1, 12, 1, 1, skin); r(8, 12, 1, 1, skin)
    }
    if (o.camera) { r(flip ? -6 : 6, 5, 6, 4, C.casing); r(flip ? -7 : 11, 6, 2, 2, '#14101e'); r(flip ? -5 : 7, 4, 2, 1, C.red) }
    if (o.pose === 'sit') {
      r(0, 13, 8, 3, o.pants)
      r(flip ? -4 : 4, 13, 6, 3, o.pants)
      r(flip ? -4 : 8, 16, 2, 4, o.pants)
      r(flip ? -5 : 8, 19, 3, 1, C.ink)
      return
    }
    const step = o.pose === 'walk' ? Math.floor(t * 6 + (o.phase || 0)) % 2 : -1
    r(1, 13, 6, 2, o.pants)
    r(1, 15, 2, 4 - (step === 0 ? 1 : 0), o.pants)
    r(5, 15, 2, 4 - (step === 1 ? 1 : 0), o.pants)
    r(step === 0 ? 0 : 1, 19 - (step === 0 ? 1 : 0), 3, 1, C.ink)
    r(step === 1 ? 5 : 4, 19 - (step === 1 ? 1 : 0), 3, 1, C.ink)
  }

  // An armchair 22 wide: its back is drawn behind the figure, seat and arms in front of its legs.
  function armchairBack(p, x, y, colour = C.velvet, dark = C.velvetDark) {
    p.rect(x, y - 26, 22, 18, colour)
    p.rect(x + 2, y - 24, 18, 2, dark)
  }
  function armchairFront(p, x, y, colour = C.velvet, dark = C.velvetDark) {
    p.rect(x - 3, y - 14, 5, 10, colour)
    p.rect(x + 20, y - 14, 5, 10, colour)
    p.rect(x - 3, y - 15, 5, 1, dark)
    p.rect(x + 20, y - 15, 5, 1, dark)
    p.rect(x + 2, y - 8, 18, 4, dark)
    p.rect(x, y - 4, 3, 4, C.woodDark)
    p.rect(x + 19, y - 4, 3, 4, C.woodDark)
  }

  function spotlight(p, x, t, i, lit) {
    p.rect(x - 1, 12, 2, 4, C.darkSteel)
    p.rect(x - 4, 16, 8, 6, C.casing)
    p.rect(x - 3, 22, 6, 1, lit ? C.bright : C.bulb)
    if (!lit) return
    const swing = Math.sin(t * 0.9 + i * 1.7) * 26
    p.poly([[x - 3, 23], [x + 3, 23], [x + swing + 18, HORIZON + 14], [x + swing - 18, HORIZON + 14]], 'rgba(255, 236, 170, 0.07)')
    p.poly([[x - 2, 23], [x + 2, 23], [x + swing + 9, HORIZON + 14], [x + swing - 9, HORIZON + 14]], 'rgba(255, 236, 170, 0.06)')
  }

  // A big window onto a city at night: sky in bands, stars, moon, three layers of towers with lit
  // windows that blink now and then, a TV tower and a spire with red warning lights.
  function skyline(p, t, x, y, w, h) {
    const sky = ['#080622', '#0e0a30', '#18103e', '#2a1450', '#4a1c62', '#7a2a6e']
    sky.forEach((c, i) => p.rect(x, y + (i * h) / sky.length, w, h / sky.length + 1, c))
    for (let i = 0; i < 22; i++) {
      const sx = x + 3 + ((i * 53) % (w - 6))
      const sy = y + 2 + ((i * 29) % 22)
      if ((i + Math.floor(t * 3)) % 7 !== 0) p.rect(sx, sy, 1, 1, i % 3 ? '#8a84c0' : '#f4f0ff')
    }
    p.rect(x + w - 24, y + 6, 8, 8, '#f4f0c0')
    p.rect(x + w - 25, y + 7, 10, 6, '#f4f0c0')
    p.rect(x + w - 21, y + 8, 2, 2, '#d8d4a8')
    p.rect(x + w - 19, y + 11, 1, 1, '#d8d4a8')
    const base = y + h
    const layers = [
      { colour: '#3a2a6e', lit: '#8a7ac8', n: 14, min: 16, max: 38, wide: 9 },
      { colour: '#1c1446', lit: '#e8b860', n: 11, min: 20, max: 48, wide: 11 },
      { colour: '#0a0820', lit: '#ffd23f', n: 9, min: 8, max: 26, wide: 14 },
    ]
    layers.forEach((l, li) => {
      for (let i = 0; i < l.n; i++) {
        const bw = l.wide - (i % 3) * 2
        const bx = x - 4 + Math.round((i * (w + 4)) / l.n) + ((i * 7 + li * 5) % 5)
        const bh = l.min + ((i * 17 + li * 11) % (l.max - l.min))
        const top = base - bh
        p.rect(bx, top, bw, bh, l.colour)
        if (i % 4 === 1) p.rect(bx + 2, top - 3, bw - 4, 3, l.colour)
        for (let wy = top + 3; wy < base - 2; wy += 3)
          for (let wx = bx + 2; wx < bx + bw - 1; wx += 3)
            if ((wx * 3 + wy * 7 + i + Math.floor(t * 1.5) * (li + 1)) % 5 === 0) p.rect(wx, wy, 1, 1, l.lit)
      }
      if (li === 1) {
        const tx = x + Math.round(w * 0.34)
        p.rect(tx, base - 56, 2, 56, l.colour)
        p.rect(tx - 3, base - 44, 8, 5, l.colour)
        p.rect(tx - 1, base - 42, 4, 1, C.bulb)
        p.rect(tx, base - 62, 2, 6, '#3a3060')
        if (Math.floor(t * 2) % 2 === 0) p.rect(tx, base - 63, 2, 1, C.red)
        const sx = x + Math.round(w * 0.7)
        p.rect(sx, base - 52, 8, 52, l.colour)
        p.rect(sx + 2, base - 58, 4, 6, l.colour)
        p.rect(sx + 3, base - 64, 2, 6, l.colour)
        if (Math.floor(t * 2 + 1) % 2 === 0) p.rect(sx + 3, base - 65, 2, 1, C.red)
      }
    })
    p.rect(x - 2, y - 2, w + 4, 2, C.gold); p.rect(x - 2, base, w + 4, 2, C.gold)
    p.rect(x - 2, y - 2, 2, h + 4, C.gold); p.rect(x + w, y - 2, 2, h + 4, C.gold)
    p.rect(x + w / 2 - 1, y, 2, h, '#2a2440')
    p.rect(x, y + Math.round(h * 0.45), w, 1, '#2a2440')
  }

  function backWall(p, t) {
    WALL.forEach((c, i) => p.rect(0, i * 19, W, 19, c))
    p.rect(0, 0, W, 6, C.ink)
    // truss
    p.rect(0, 8, W, 2, C.steel)
    p.rect(0, 13, W, 1, C.darkSteel)
    for (let x = 0; x < W; x += 6) p.rect(x, 10, 1, 3, C.darkSteel)
    // talk show wall: wooden slats, round window to a night city, logo
    p.rect(30, 30, 240, 82, '#1c1238')
    for (let x = 34; x < 266; x += 8) p.rect(x, 30, 4, 82, '#24183f')
    skyline(p, t, 90, 30, 120, 62)
    const logo = 'FRIENDSDUEL'
    // on air
    const on = Math.floor(t * 1.5) % 2 === 0
    p.rect(232, 38, 30, 11, on ? C.red : C.redDark)
    p.text('ON AIR', 234, 41, on ? C.white : '#c06070')
    // game area: big LED wall
    p.rect(372, 22, 176, 80, C.darkSteel)
    p.rect(374, 24, 172, 76, C.led)
    for (let x = 374; x < 546; x += 4) p.rect(x, 24, 1, 76, '#0c0624')
  }

  function gameBoard(p, t) {
    const title = 'UMFRAGEBRETT'
    p.text(title, 460 - p.width(title) / 2, 30, C.gold)
    const rows = ['KAFFEE 24', 'ZAHNPUTZEN 18', 'DUSCHEN 12', '', '']
    rows.forEach((row, i) => {
      const y = 40 + i * 11
      p.rect(392, y, 136, 9, i < 3 ? C.ledLit : '#1a1048')
      p.rect(394, y + 1, 7, 7, i < 3 ? C.gold : '#2a2060')
      p.text(String(i + 1), 396, y + 2, C.ink)
      if (row) p.text(row, 405, y + 2, C.white)
    })
    const lit = Math.floor(t * 3) % 2
    for (let i = 0; i < 3; i++) p.rect(440 + i * 14, 94, 10, 3, i === 0 || lit ? C.red : '#3a1020')
  }

  function floor(p) {
    for (let y = HORIZON; y < H; y += 4) p.rect(0, y, W, 4, (y / 4) % 2 ? C.floorA : C.floorB)
    for (let x = -300; x < W + 300; x += 24) {
      const fx = x
      p.poly([[fx, HORIZON], [fx + 1, HORIZON], [fx + (fx - 310) * 0.9 + 1, H], [fx + (fx - 310) * 0.9, H]], 'rgba(120, 90, 200, 0.18)')
    }
  }

  function talkRiser(p) {
    p.rect(36, 104, 228, 8, '#2a1a50')
    p.rect(36, 112, 228, 10, '#1a1036')
    for (let x = 40; x < 260; x += 10) if (x < 110 || x > 186) p.rect(x, 116, 4, 2, C.bulb)
    p.rect(112, 113, 76, 8, C.ink)
    p.text('FRIENDSDUEL', 150 - p.width('FRIENDSDUEL') / 2, 115, C.gold)
    // little table with mugs
    p.rect(138, 96, 24, 3, C.wood)
    p.rect(148, 99, 4, 5, C.woodDark)
    p.rect(141, 93, 3, 3, C.white)
    p.rect(155, 93, 3, 3, C.white)
  }

  function gameFurniture(p) {
    // team podiums
    for (const [x, team, score] of [[344, 'red', '40'], [528, 'blue', '30']]) {
      const c = team === 'red' ? C.red : C.blue
      const d = team === 'red' ? C.redDark : C.blueDark
      p.rect(x, 100, 48, 24, d)
      p.rect(x, 100, 48, 3, c)
      p.rect(x + 2, 106, 44, 12, C.ink)
      p.text(team === 'red' ? 'ROT' : 'BLAU', x + 4, 109, c)
      p.text(score, x + 36, 109, C.white)
      p.rect(x + 8, 97, 6, 3, c)
      p.rect(x + 34, 97, 6, 3, c)
    }
  }

  function audience(p, t, clapping) {
    const shirts = ['#3a2a60', '#2a3a5a', '#4a2a4a', '#2a4a4a', '#3a3a3a']
    const hairs = ['#1a1010', '#5a3a1a', '#c8a050', '#2a1a2a', '#888090']
    for (let row = 0; row < 2; row++) {
      const y = 182 + row * 12
      const size = 2
      for (let i = 0; i < 40; i++) {
        const x = i * 17 - 20 + row * 8
        person(p, x, y, {
          pose: 'back', size, shirt: shirts[(i + row) % 5], hair: hairs[(i * 3 + row) % 5],
          clap: clapping && (i + row) % 3 !== 0,
        }, t + i * 0.13)
      }
    }
    p.rect(0, 176, W, 4, 'rgba(5, 3, 12, 0.6)')
  }

  const PLAYERS = [
    { name: 'Anna', hair: '#ff4fa0', shirt: C.red, pants: '#2a4a9a', skin: C.skin[0] },
    { name: 'Ben', hair: '#2a1a10', shirt: C.red, pants: '#2a2a2a', skin: C.skin[1] },
    { name: 'Carla', hair: '#ffb040', shirt: C.blue, pants: '#1a1a3a', skin: C.skin[3] },
    { name: 'Dirk', hair: '#6a4aa0', shirt: C.blue, pants: '#2a2a2a', skin: C.skin[2] },
  ]
  const HOST = { hair: '#3a2010', shirt: '#ffd23f', pants: '#1a1030', tie: C.red, skin: C.skin[0], smile: true }

  function paint(ctx, o) {
    const camX = o.camX || 0
    const t = o.t || 0
    const p = make(ctx, camX, o.camY || 0, o.k || 2)
    ctx.imageSmoothingEnabled = false
    backWall(p, t)
    gameBoard(p, t)
    floor(p)
    // behind the set: a stagehand with headset walks along the back wall
    const hx = 20 + ((t * 14) % 300)
    person(p, hx, 104, { pose: 'walk', shirt: '#2a2a3a', pants: '#1a1a24', hair: '#2a1a10', headset: true, skin: C.skin[2] }, t)
    // a camera woman behind the podiums in the game area
    person(p, 600 - ((t * 10) % 260), 98, { pose: 'walk', facing: 'left', shirt: '#3a2a2a', pants: '#1a1a24', hair: '#c8a050', camera: true, skin: C.skin[0] }, t + 0.3)
    for (const x of [60, 140, 220, 300, 380, 460, 540, 600]) spotlight(p, x, t, x / 80, true)
    talkRiser(p)
    // armchairs with the players, host chair on the left
    const seats = [90, 166, 196, 226]
    armchairBack(p, 54, 106, '#4a3a8a', '#2a1a5a')
    armchairFront(p, 54, 106, '#4a3a8a', '#2a1a5a')
    PLAYERS.forEach((pl, i) => {
      armchairBack(p, seats[i], 106)
      if (!(o.empty && i > 1)) p.avatar(pl.name, seats[i] + 11, 103, o.cheer && i < 2 ? 'happy' : 'normal')
      armchairFront(p, seats[i], 106)
    })
    // players stand behind the podiums, which hide their legs
    PLAYERS.forEach((pl, i) => {
      const x = i < 2 ? 356 + i * 22 : 540 + (i - 2) * 22
      p.avatar(pl.name, x, 104, 'normal')
    })
    gameFurniture(p)
    // the host walks between the two areas or stands where o.hostX says
    const hostX = o.hostX !== undefined ? o.hostX : 40 + ((t * 18) % 60)
    p.avatar('Host', hostX, (o.hostY || 124) - (o.hostX === undefined && Math.floor(t * 6) % 2 ? 1 : 0), 'normal', o.hostFacing === 'left')
    // the host lectern stands in front of the host
    p.rect(450, 108, 20, 18, '#2a1a50')
    p.rect(448, 106, 24, 3, C.gold)
    p.rect(456, 113, 8, 8, C.gold)
    // foreground camera on a dolly
    const camWorld = o.dollyX !== undefined ? o.dollyX : 250 + Math.sin(t * 0.6) * 20
    p.rect(camWorld - 2, 150, 34, 4, C.darkSteel)
    p.rect(camWorld, 154, 4, 4, C.ink); p.rect(camWorld + 26, 154, 4, 4, C.ink)
    p.rect(camWorld + 14, 120, 3, 30, C.steel)
    p.rect(camWorld + 2, 108, 26, 14, C.casing)
    p.rect(camWorld - 4, 111, 6, 8, '#14101e')
    p.rect(camWorld + 22, 106, 4, 2, C.red)
    person(p, camWorld + 32, 158, { pose: 'stand', facing: 'left', shirt: '#2a2a3a', pants: '#1a1a24', hair: '#1a1010', headset: true, skin: C.skin[1], size: 2 }, t)
    audience(p, t, o.applause)
  }

  // The audience seen from the stage: rows on a tribune, an APPLAUS sign above.
  function paintAudience(ctx, o) {
    const t = o.t || 0
    const p = make(ctx, 0)
    const w = 320
    WALL.forEach((c, i) => p.rect(0, i * 30, w, 30, c))
    const lit = Math.floor(t * 2) % 2 === 0
    p.rect(110, 8, 100, 18, lit ? C.red : C.redDark)
    p.rect(112, 10, 96, 14, lit ? '#ff6a7a' : '#5a1020')
    p.text('APPLAUS', 160 - p.width('APPLAUS', 2) / 2, 12, lit ? C.white : '#a05060', 2)
    const shirts = ['#ff6a7a', '#7ab8ff', '#3fffb0', '#ffd23f', '#c07aff', '#ff9a4a']
    const hairs = ['#1a1010', '#5a3a1a', '#c8a050', '#ff4fa0', '#888090', '#2a1a2a']
    for (let row = 0; row < 3; row++) {
      const y = 92 + row * 40
      for (let i = 0; i < 15; i++) {
        const x = -6 + i * 22 + (row % 2) * 11
        person(p, x, y, {
          pose: o.applause ? 'clap' : 'stand', size: 2, shirt: shirts[(i + row * 5) % 6],
          hair: hairs[(i * 2 + row) % 6], pants: '#1a1036', skin: C.skin[(i + row) % 4], smile: true, phase: i + row,
        }, t)
      }
      p.rect(0, y - 16, w, 4, '#3a2a6a')
      p.rect(0, y - 12, w, 40, '#1a1036')
      for (let x = 4; x < w; x += 22) p.rect(x + (row % 2) * 11, y - 12, 18, 6, '#2a1a50')
    }
  }

  return { paint, paintAudience, W, H }
})()
if (typeof module !== 'undefined') module.exports = Studio
