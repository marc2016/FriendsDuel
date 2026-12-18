// Mockups für die Fernsehshow: ein Fernsehstudio als einziger Hintergrund, Moderator, Publikum.
// Läuft im Browser: window.Studio.paint(context, width, height, horizonShare, options) und
// window.Studio.figure(context, x, y, size, kind, pose).

;(function () {
  function makePen(paint) {
    const rect = (x, y, w, h, c) => {
      paint.fillStyle = c
      paint.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
    }
    const plot = (x, y, c) => rect(x, y, 1, 1, c)
    const line = (x0, y0, x1, y1, c) => {
      let x = Math.round(x0)
      let y = Math.round(y0)
      const ex = Math.round(x1)
      const ey = Math.round(y1)
      const dx = Math.abs(ex - x)
      const dy = -Math.abs(ey - y)
      const sx = x < ex ? 1 : -1
      const sy = y < ey ? 1 : -1
      let err = dx + dy
      for (;;) {
        plot(x, y, c)
        if (x === ex && y === ey) return
        const e2 = 2 * err
        if (e2 >= dy) {
          err += dy
          x += sx
        }
        if (e2 <= dx) {
          err += dx
          y += sy
        }
      }
    }
    const beam = (x, y, toX0, toX1, toY, c, every = 2) => {
      for (let yy = Math.round(y); yy < toY; yy++) {
        const t = (yy - y) / (toY - y)
        const a = x + (toX0 - x) * t
        const b = x + (toX1 - x) * t
        for (let xx = Math.round(Math.min(a, b)); xx <= Math.max(a, b); xx++)
          if ((xx + yy) % every === 0) plot(xx, yy, c)
      }
    }
    return { rect, plot, line, beam }
  }

  function randomFrom(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      return seed / 4294967296
    }
  }

  const LETTERS = {
    O: ['0110', '1001', '1001', '1001', '0110'],
    N: ['1001', '1101', '1011', '1001', '1001'],
    A: ['0110', '1001', '1111', '1001', '1001'],
    I: ['111', '010', '010', '010', '111'],
    R: ['1110', '1001', '1110', '1010', '1001'],
    V: ['1001', '1001', '1001', '0110', '0110'],
    S: ['0111', '1000', '0110', '0001', '1110'],
  }
  function word(pen, text, x, y, size, c) {
    let cx = x
    for (const ch of text) {
      if (ch === ' ') {
        cx += 3 * size
        continue
      }
      LETTERS[ch].forEach((row, gy) =>
        [...row].forEach((bit, gx) => {
          if (bit === '1') pen.rect(cx + gx * size, y + gy * size, size, size, c)
        }),
      )
      cx += (LETTERS[ch][0].length + 1) * size
    }
  }

  const WALL = ['#0b0620', '#100828', '#150a30', '#1a0c38', '#1f0e40', '#241048']

  function floor(pen, w, h, horizon) {
    pen.rect(0, horizon, w, h - horizon, '#0a0618')
    pen.rect(0, horizon, w, 1, '#ff2f8e')
    for (let row = 1; ; row++) {
      const y = horizon + Math.round(row * row * 0.35 + row * 1.2)
      if (y >= h) break
      pen.rect(0, y, w * 0.38, 1, '#7a1830')
      pen.rect(w * 0.38, y, w * 0.24, 1, '#6b4a12')
      pen.rect(w * 0.62, y, w, 1, '#123f7a')
    }
    for (let ray = -14; ray <= 14; ray++) {
      const c = ray < -3 ? '#a82040' : ray > 3 ? '#1f63b8' : '#b8862a'
      pen.line(w / 2 + ray * 4, horizon, w / 2 + ray * w * 0.09, h + 4, c)
    }
  }

  function camera(pen, x, base, s, facing, tally) {
    // Stativ, Kopf, Gehäuse mit Objektiv zur Bühnenmitte, rotes Licht für "läuft".
    const legs = 22 * s
    pen.line(x, base - legs, x - 9 * s, base, '#5a5070')
    pen.line(x, base - legs, x + 9 * s, base, '#5a5070')
    pen.line(x, base - legs, x, base, '#5a5070')
    pen.rect(x - 3 * s, base - legs - 3 * s, 6 * s, 3 * s, '#3a3050')
    const bw = 22 * s
    const bh = 12 * s
    const bx = facing > 0 ? x - 8 * s : x - bw + 8 * s
    const by = base - legs - 3 * s - bh
    pen.rect(bx, by, bw, bh, '#2a2440')
    pen.rect(bx, by, bw, 2, '#4a4070')
    const lx = facing > 0 ? bx + bw : bx - 9 * s
    pen.rect(lx, by + 2 * s, 9 * s, bh - 4 * s, '#14101e')
    pen.rect(facing > 0 ? lx + 9 * s - 2 : lx, by + 3 * s, 2, bh - 6 * s, '#5aa0ff')
    pen.rect(bx + (facing > 0 ? 2 : bw - 6 * s), by - 4 * s, 4 * s, 4 * s, '#2a2440')
    pen.rect(bx + (facing > 0 ? 3 : bw - 5 * s), by - 3 * s, 2 * s, 2 * s, tally ? '#ff3f5a' : '#5a1a20')
    pen.rect(facing > 0 ? bx - 8 * s : bx + bw, by + bh - 3 * s, 8 * s, 2, '#5a5070')
  }

  function crane(pen, w, horizon, s) {
    // Kamerakran von rechts hinten über die Bühne.
    const px = w * 0.86
    pen.rect(px - 2, horizon - 40 * s, 4, 40 * s, '#3a3050')
    pen.rect(px - 7 * s, horizon - 4, 14 * s, 4, '#3a3050')
    const ex = w * 0.62
    const ey = horizon - 96 * s
    pen.line(px + 18 * s, horizon - 30 * s, ex, ey, '#5a5070')
    pen.line(px + 18 * s, horizon - 29 * s, ex, ey + 1, '#3a3050')
    pen.rect(px + 14 * s, horizon - 34 * s, 8 * s, 8 * s, '#2a2440')
    pen.rect(ex - 10 * s, ey, 14 * s, 9 * s, '#2a2440')
    pen.rect(ex - 16 * s, ey + 2 * s, 6 * s, 5 * s, '#14101e')
    pen.rect(ex + 1, ey - 3, 3, 3, '#ff3f5a')
  }

  function onAir(pen, x, y, s, lit) {
    pen.rect(x, y, 33, 11, '#1a0c20')
    pen.rect(x + 1, y + 1, 31, 9, lit ? '#ff3f5a' : '#4a1a22')
  }

  function audienceRow(pen, w, h, s, random, clap) {
    // Publikum ganz vorne: Köpfe und Schultern vor der Bühne, beim Applaus Hände hoch.
    const u = 2 * s
    const top = h - 13 * u
    const colours = ['#2a1e48', '#33245a', '#261a40']
    for (let x = -4; x < w; x += 9 * u) {
      const c = colours[Math.floor(random() * colours.length)]
      const hy = top + random() * 3 * u
      pen.rect(x, hy + 6 * u, 9 * u, h, c)
      pen.rect(x + 2 * u, hy, 5 * u, 6 * u, c)
      pen.rect(x + 2 * u, hy, 5 * u, 1, '#5a4a8a')
      pen.rect(x, hy + 6 * u, 9 * u, 1, '#5a4a8a')
      if (clap && random() < 0.8) {
        const hand = '#e8c8a8'
        if (random() < 0.55) {
          pen.rect(x + 0.5 * u, hy - 5 * u, 1.5 * u, 11 * u, c)
          pen.rect(x + 7 * u, hy - 5 * u, 1.5 * u, 11 * u, c)
          pen.rect(x + 0.5 * u, hy - 7 * u, 2 * u, 2 * u, hand)
          pen.rect(x + 6.5 * u, hy - 7 * u, 2 * u, 2 * u, hand)
        } else {
          pen.rect(x + 3 * u, hy + 3 * u, 3 * u, 2 * u, hand)
        }
      }
    }
  }

  function paint(context, w, h, share, options = {}) {
    const pen = makePen(context)
    const random = randomFrom(5)
    const horizon = Math.round(h * share)
    const s = Math.min(1, w / 180)
    const cx = w / 2

    const band = Math.ceil(horizon / WALL.length)
    WALL.forEach((c, i) => pen.rect(0, i * band, w, band, c))
    // Wandpaneele mit Fugen und kleinen Lichtpunkten.
    for (let x = 0; x < w; x += 16 * s) pen.rect(x, 14, 1, horizon - 14, '#2a1650')
    for (let i = 0; i < (w * horizon) / 260; i++)
      pen.plot(random() * w, 16 + random() * (horizon - 30), random() < 0.5 ? '#3a2470' : '#5a3a90')

    // Traverse mit Scheinwerfern und Lichtkegeln.
    const beams = options.beams || ['#3a1a5a', '#4a3420', '#1a345a']
    const lamps = w < 200 ? [0.2, 0.5, 0.8] : [0.1, 0.3, 0.5, 0.7, 0.9]
    lamps.forEach((p, i) => {
      const x = w * p
      const target = options.focus != null ? w * options.focus : x + (x < cx ? 30 : x > cx ? -30 : 0) * s
      pen.beam(x, 14, target - 14 * s, target + 14 * s, horizon, beams[i % beams.length], 3)
    })
    // LED-Wand in der Mitte mit Glühbirnenrahmen.
    const lw = Math.round(132 * s)
    const lh = Math.round(62 * s)
    const lx = Math.round(cx - lw / 2)
    const ly = horizon - lh - 18 * s
    pen.rect(lx - 4, ly - 4, lw + 8, lh + 8, '#2a1650')
    for (let i = 0; i <= lw + 8; i += 3) {
      pen.plot(lx - 4 + i, ly - 4, i % 6 ? '#ffd23f' : '#fff4c0')
      pen.plot(lx - 4 + i, ly + lh + 3, i % 6 ? '#ffd23f' : '#fff4c0')
    }
    for (let i = 0; i <= lh + 8; i += 3) {
      pen.plot(lx - 4, ly - 4 + i, '#ffd23f')
      pen.plot(lx + lw + 3, ly - 4 + i, '#ffd23f')
    }
    pen.rect(lx, ly, lw, lh, '#120830')
    for (let y = ly; y < ly + lh; y += 2) pen.rect(lx, y, lw, 1, '#1a0c40')
    if (options.screen !== false) {
      // Sendelogo: achteckige Medaille mit VS, Rot links, Blau rechts.
      const r = Math.round(22 * s)
      const my = ly + lh / 2
      for (let y = -r; y <= r; y++) {
        const half = r - Math.max(0, Math.abs(y) - r * 0.55)
        pen.rect(cx - half, my + y, half, 1, '#c8203a')
        pen.rect(cx, my + y, half, 1, '#1f63b8')
      }
      const ir = Math.round(r * 0.62)
      for (let y = -ir; y <= ir; y++) {
        const half = ir - Math.max(0, Math.abs(y) - ir * 0.55)
        pen.rect(cx - half, my + y, half * 2, 1, '#ffd23f')
      }
      const vs = Math.max(1, Math.round(2 * s))
      word(pen, 'VS', Math.round(cx - 4.5 * vs), Math.round(my - 2.5 * vs), vs, '#120830')
      for (let i = 0; i < 6; i++) {
        pen.rect(lx + 6 * s + i * 7 * s, ly + lh - 8 * s, 4 * s, 3 * s, '#ff3f5a')
        pen.rect(lx + lw - 10 * s - i * 7 * s, ly + lh - 8 * s, 4 * s, 3 * s, '#3f8aff')
      }
    }
    // Leuchtsäulen in den Teamfarben.
    for (const [x, c, dim] of [
      [lx - 18 * s, '#ff3f5a', '#7a1830'],
      [lx + lw + 12 * s, '#3f8aff', '#123f7a'],
    ]) {
      for (let y = ly - 6; y < horizon; y += 4) {
        pen.rect(x, y, 6 * s, 3, (y / 4) % 3 === 0 ? c : dim)
      }
    }
    // Bühnenkante mit Stufe.
    pen.rect(cx - lw * 0.8, horizon - 6 * s, lw * 1.6, 6 * s, '#1d1040')
    pen.rect(cx - lw * 0.8, horizon - 6 * s, lw * 1.6, 1, '#ff8ad0')

    pen.rect(0, 0, w, 14, '#0b0620')
    pen.rect(0, 4, w, 2, '#5a5070')
    pen.rect(0, 10, w, 2, '#5a5070')
    for (let x = 0; x < w; x += 6) pen.line(x, 6, x + 4, 10, '#3a3050')
    lamps.forEach((p) => {
      const x = w * p
      pen.rect(x - 4, 12, 8, 6, '#2a2440')
      pen.rect(x - 3, 17, 6, 2, '#fff4c0')
    })

    onAir(pen, w < 200 ? 6 : 12, 22, s, options.onAir !== false)
    word(pen, 'ON AIR', (w < 200 ? 6 : 12) + 3, 25, 1, options.onAir !== false ? '#fff4f4' : '#7a3a42')

    camera(pen, w * (w < 200 ? 0.1 : 0.14), horizon, s, 1, true)
    if (w >= 200) camera(pen, w * 0.95, horizon, s, -1, false)
    if (w >= 200) crane(pen, w, horizon, s)
    floor(pen, w, h, horizon)
    if (options.audience) audienceRow(pen, w, h, s, random, options.clap)
  }

  // Figuren im Stil der Pixel-Avatare: 16 breit, 22 hoch, nur Rechtecke.
  const FIGURES = {
    host: { skin: '#e8b890', hair: '#2a1a10', top: '#ffd23f', topDark: '#b8862a', legs: '#1a1030', tie: '#ff3f5a' },
    red: { skin: '#c08860', hair: '#ff8ad0', top: '#e8e2ff', topDark: '#c8203a', legs: '#2a3a8a', tie: '#c8203a' },
    blue: { skin: '#f0c8a0', hair: '#5a3a20', top: '#3fd0ff', topDark: '#1f63b8', legs: '#1a1a3a', tie: '#1f63b8' },
  }
  function figure(context, x, y, size, kind, pose = 'stand') {
    const pen = makePen(context)
    const f = FIGURES[kind]
    const p = (gx, gy, gw, gh, c) => pen.rect(x + gx * size, y + gy * size, gw * size, gh * size, c)
    p(4, 0, 8, 3, f.hair)
    p(4, 3, 8, 7, f.skin)
    p(4, 3, 8, 1, f.hair)
    p(6, 5, 1, 2, '#120a2e')
    p(9, 5, 1, 2, '#120a2e')
    p(6, 8, 4, 1, '#7a2a3a')
    p(3, 10, 10, 7, f.top)
    p(3, 10, 1, 7, f.topDark)
    p(12, 10, 1, 7, f.topDark)
    if (kind === 'host') {
      p(7, 10, 2, 1, f.tie)
      p(6, 11, 4, 1, f.tie)
      p(7, 11, 2, 6, '#fff4c0')
      p(7, 11, 2, 1, f.tie)
    } else {
      p(3, 10, 10, 1, f.tie)
    }
    p(4, 17, 3, 4, f.legs)
    p(9, 17, 3, 4, f.legs)
    p(4, 21, 3, 1, '#e8e2ff')
    p(9, 21, 3, 1, '#e8e2ff')
    if (pose === 'mic') {
      p(13, 8, 2, 6, f.top)
      p(13, 6, 2, 2, f.skin)
      p(13, 3, 2, 3, '#3a3050')
      p(13, 2, 2, 1, '#9a92c0')
      p(1, 10, 2, 6, f.top)
      p(1, 16, 2, 1, f.skin)
    } else if (pose === 'wave') {
      p(13, 4, 2, 7, f.top)
      p(13, 2, 2, 2, f.skin)
      p(1, 10, 2, 6, f.top)
      p(1, 16, 2, 1, f.skin)
    } else {
      p(1, 10, 2, 6, f.top)
      p(13, 10, 2, 6, f.top)
      p(1, 16, 2, 1, f.skin)
      p(13, 16, 2, 1, f.skin)
    }
  }

  window.Studio = { paint, figure }
})()
