// Vorschläge für #112: jedes Spiel bekommt seine eigene Pixel-Bühne.
// Alle teilen den Aufbau der heutigen Bühne (Himmel in harten Bändern, Horizont, Gitterboden in
// Rot, Gold und Blau für die Teams), damit Texttafeln und Teamseiten gleich bleiben. Jedes Spiel
// tauscht die Himmelsfarben und das Motiv in der Mitte und an den Seiten.
// Läuft im Browser: window.paintGameStage(context, game, width, height, horizonShare).

;(function () {
  function randomFrom(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      return seed / 4294967296
    }
  }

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
    const disc = (cx, cy, r, c, clipBottom = Infinity) => {
      for (let y = Math.round(cy - r); y <= cy + r && y < clipBottom; y++) {
        const half = Math.floor(Math.sqrt(Math.max(0, r * r - (y - cy) ** 2)))
        rect(cx - half, y, half * 2, 1, c)
      }
    }
    const ring = (cx, cy, r, thickness, c, clipBottom = Infinity) => {
      for (let y = Math.round(cy - r); y <= cy + r && y < clipBottom; y++) {
        const outer = Math.floor(Math.sqrt(Math.max(0, r * r - (y - cy) ** 2)))
        const ri = r - thickness
        const inner =
          Math.abs(y - cy) < ri ? Math.floor(Math.sqrt(Math.max(0, ri * ri - (y - cy) ** 2))) : -1
        if (inner < 0) rect(cx - outer, y, outer * 2, 1, c)
        else {
          rect(cx - outer, y, outer - inner, 1, c)
          rect(cx + inner, y, outer - inner, 1, c)
        }
      }
    }
    const beam = (x, y, toX0, toX1, toY, c, every = 2) => {
      for (let yy = y; yy < toY; yy++) {
        const t = (yy - y) / (toY - y)
        const a = x + (toX0 - x) * t
        const b = x + (toX1 - x) * t
        for (let xx = Math.round(Math.min(a, b)); xx <= Math.max(a, b); xx++)
          if ((xx + yy) % every === 0) plot(xx, yy, c)
      }
    }
    return { rect, plot, line, disc, ring, beam }
  }

  function sky(pen, width, horizon, colours, random, starColours) {
    const band = Math.ceil(horizon / colours.length)
    colours.forEach((c, i) => {
      pen.rect(0, i * band, width, band, c)
      if (i === 0) return
      for (let x = 0; x < width; x++) {
        if (x % 2 === 0) pen.plot(x, i * band, colours[i - 1])
        if (x % 4 === 1) pen.plot(x, i * band + 1, colours[i - 1])
      }
    })
    if (!starColours) return
    for (let s = 0; s < (width * horizon) / 200; s++) {
      const x = Math.floor(random() * width)
      const y = Math.floor(random() * (horizon - 24))
      pen.plot(x, y, starColours[Math.floor(random() * starColours.length)])
    }
  }

  function floor(pen, width, height, horizon, edge) {
    pen.rect(0, horizon, width, height - horizon, '#0a0618')
    pen.rect(0, horizon, width, 1, edge)
    for (let row = 1; ; row++) {
      const y = horizon + Math.round(row * row * 0.35 + row * 1.2)
      if (y >= height) break
      pen.rect(0, y, width * 0.38, 1, '#7a1830')
      pen.rect(width * 0.38, y, width * 0.24, 1, '#6b4a12')
      pen.rect(width * 0.62, y, width, 1, '#123f7a')
    }
    for (let ray = -14; ray <= 14; ray++) {
      const c = ray < -3 ? '#a82040' : ray > 3 ? '#1f63b8' : '#b8862a'
      pen.line(width / 2 + ray * 4, horizon, width / 2 + ray * width * 0.09, height + 4, c)
    }
  }

  function skyline(pen, random, from, to, horizon, height, bodies, lights) {
    let x = from
    while (x < to) {
      const w = 6 + Math.floor(random() * 12)
      const h = 10 + Math.floor(random() * height * 0.2)
      pen.rect(x, horizon - h, w, h, bodies[Math.floor(random() * bodies.length)])
      for (let wy = horizon - h + 3; wy < horizon - 2; wy += 3)
        for (let wx = x + 2; wx < x + w - 1; wx += 3)
          if (random() < 0.3) pen.plot(wx, wy, lights[Math.floor(random() * lights.length)])
      x += w + Math.floor(random() * 3)
    }
  }

  // Kleine Pixelschrift für Fragezeichen und Noten, 5 breit, 7 hoch.
  const GLYPHS = {
    '?': ['01110', '10001', '00001', '00110', '00100', '00000', '00100'],
    note: ['00110', '00111', '00101', '00100', '01100', '11100', '11000'],
    x: ['10001', '01010', '00100', '01010', '10001'],
  }
  function glyph(pen, name, x, y, size, c) {
    GLYPHS[name].forEach((row, gy) =>
      [...row].forEach((bit, gx) => {
        if (bit === '1') pen.rect(x + gx * size, y + gy * size, size, size, c)
      }),
    )
  }

  const GAMES = {
    // Umfragebrett: Studio mit der großen Antworttafel und Scheinwerfern.
    surveyBoard: {
      title: 'Umfragebrett',
      sky: ['#0b0620', '#160a33', '#241047', '#35135a', '#4a1766', '#5e1a6e'],
      stars: ['#e8e2ff', '#9ad8ff'],
      edge: '#ffd23f',
      draw(pen, w, h, horizon, s, random, narrow) {
        const cx = w / 2
        pen.beam(w * 0.08, 0, cx - 60 * s, cx - 10 * s, horizon, '#6a2c8a')
        pen.beam(w * 0.92, 0, cx + 10 * s, cx + 60 * s, horizon, '#6a2c8a')
        const bw = Math.round(112 * s)
        const bh = Math.round(66 * s)
        const bx = Math.round(cx - bw / 2)
        const by = horizon - bh - 4
        pen.rect(bx - 3, by - 3, bw + 6, bh + 6, '#b8862a')
        pen.rect(bx - 2, by - 2, bw + 4, bh + 4, '#ffd23f')
        pen.rect(bx, by, bw, bh, '#120a2e')
        for (let i = 0; i < bw + 6; i += 4) {
          pen.plot(bx - 3 + i, by - 3, i % 8 === 0 ? '#ffffff' : '#ff8ad0')
          pen.plot(bx - 3 + i, by + bh + 2, i % 8 === 0 ? '#ffffff' : '#ff8ad0')
        }
        const tw = Math.floor((bw - 9) / 2)
        const th = Math.floor((bh - 15) / 4)
        for (let col = 0; col < 2; col++)
          for (let row = 0; row < 4; row++) {
            const tx = bx + 3 + col * (tw + 3)
            const ty = by + 3 + row * (th + 3)
            const open = (col + row) % 3 === 0
            pen.rect(tx, ty, tw, th, open ? '#ffc23f' : '#1f63b8')
            pen.rect(tx, ty, tw, 1, open ? '#ffe15a' : '#5aa0ff')
            pen.rect(tx + 3, ty + Math.floor(th / 2) - 1, tw * (open ? 0.6 : 0.15), 2, open ? '#6b4a12' : '#9ad8ff')
          }
        pen.rect(cx - 2, by + bh + 3, 4, horizon - by - bh - 3, '#b8862a')
        for (const tx of [w * 0.06, w * 0.94 - 6]) {
          pen.rect(tx, horizon - 70 * s, 6, 70 * s, '#2a1850')
          for (let y = horizon - 70 * s; y < horizon; y += 6) pen.line(tx, y, tx + 5, y + 5, '#4a2f80')
          pen.rect(tx - 2, horizon - 74 * s, 10, 5, '#e8e2ff')
        }
      },
    },

    // Filmplakate: Freiluftkino mit Leinwand, Glühbirnenrahmen und Suchscheinwerfern.
    posterRound: {
      title: 'Filmplakate',
      sky: ['#07051a', '#0e0a2a', '#1a0d36', '#2b0f3c', '#3f1238', '#561430'],
      stars: ['#e8e2ff', '#ffd23f'],
      edge: '#ff3f5a',
      draw(pen, w, h, horizon, s, random, narrow) {
        const cx = w / 2
        pen.beam(w * 0.2, horizon, w * 0.02, w * 0.12, 0, '#3a2a6a', 3)
        pen.beam(w * 0.8, horizon, w * 0.88, w * 0.98, 0, '#3a2a6a', 3)
        skyline(pen, random, 0, w * 0.3, horizon, h, ['#160c30', '#1d1040'], ['#ffd23f', '#ff8ad0'])
        skyline(pen, random, w * 0.7, w, horizon, h, ['#160c30', '#1d1040'], ['#ffd23f', '#ff8ad0'])
        const sw = Math.round(120 * s)
        const sh = Math.round(64 * s)
        const sx = Math.round(cx - sw / 2)
        const sy = horizon - sh - 12
        pen.rect(sx - 4, sy - 4, sw + 8, sh + 8, '#3a1020')
        for (let i = 0; i <= sw + 8; i += 3) {
          pen.plot(sx - 4 + i, sy - 4, i % 6 ? '#ffd23f' : '#fff4c0')
          pen.plot(sx - 4 + i, sy + sh + 3, i % 6 ? '#ffd23f' : '#fff4c0')
        }
        for (let i = 0; i <= sh + 8; i += 3) {
          pen.plot(sx - 4, sy - 4 + i, '#ffd23f')
          pen.plot(sx + sw + 3, sy - 4 + i, '#ffd23f')
        }
        pen.rect(sx, sy, sw, sh, '#c8c0e8')
        pen.rect(sx, sy, sw, sh * 0.55, '#8a7ac8')
        pen.disc(sx + sw * 0.72, sy + sh * 0.3, 7 * s, '#ffe15a')
        for (let i = 0; i < sw * 0.6; i++) {
          const peak = Math.abs(i - sw * 0.3)
          pen.rect(sx + i, sy + sh * 0.35 + peak * 0.8, 1, sh, '#4a3a7a')
        }
        pen.rect(sx, sy + sh * 0.85, sw, sh * 0.15, '#2a1f4a')
        pen.rect(sx + 8, sy + sh, 3, horizon - sy - sh, '#3a1020')
        pen.rect(sx + sw - 11, sy + sh, 3, horizon - sy - sh, '#3a1020')
        for (const fx of [sx - 22 * s, sx + sw + 8 * s]) {
          pen.ring(fx + 7 * s, horizon - 14 * s, 8 * s, 3, '#9a92c0')
          pen.disc(fx + 7 * s, horizon - 14 * s, 2, '#9a92c0')
        }
      },
    },

    // Mehrheit gewinnt: Torte und Balken als Stadt, davor ein Publikum mit erhobenen Händen.
    majorityGame: {
      title: 'Mehrheit gewinnt',
      sky: ['#04141c', '#062028', '#082c34', '#0c3a40', '#124a4a', '#1a5a50'],
      stars: ['#e8ffe2', '#9affd8'],
      edge: '#3fffb0',
      draw(pen, w, h, horizon, s, random, narrow) {
        const cx = w / 2
        const r = Math.round(36 * s)
        const cy = horizon - r - 10
        for (let y = cy - r; y <= cy + r; y++) {
          const half = Math.floor(Math.sqrt(Math.max(0, r * r - (y - cy) ** 2)))
          for (let x = -half; x < half; x++) {
            const angle = Math.atan2(y - cy, x)
            const c =
              angle > -Math.PI / 2 && angle < Math.PI / 3
                ? '#3fffb0'
                : angle >= Math.PI / 3 && angle < Math.PI * 0.85
                  ? '#ffd23f'
                  : '#ff3f86'
            pen.plot(cx + x, y, c)
          }
        }
        let x = 4
        for (const [bw, bh, c] of [
          [10, 30, '#ff3f86'],
          [10, 48, '#3fffb0'],
          [10, 22, '#ffd23f'],
          [10, 60, '#3fffb0'],
          [10, 36, '#ff3f86'],
        ].slice(0, narrow ? 1 : 5)) {
          pen.rect(x, horizon - bh * s, bw, bh * s, c)
          pen.rect(x, horizon - bh * s, bw, 2, '#e8ffe2')
          pen.rect(w - x - bw, horizon - bh * s * 0.9, bw, bh * s * 0.9, c)
          pen.rect(w - x - bw, horizon - bh * s * 0.9, bw, 2, '#e8ffe2')
          x += bw + 4
        }
        for (let px = 2; px < w; px += 7) {
          const up = random() < 0.6
          const c = '#02090c'
          pen.rect(px, horizon - 6, 5, 6, c)
          pen.rect(px + 1, horizon - 9, 3, 3, c)
          if (up) pen.rect(px + (random() < 0.5 ? 0 : 4), horizon - 14, 1, 6, c)
        }
      },
    },

    // Stadt, Land, Fluss: Berge, ein Fluss bis zum Horizont, eine Stadt am Ufer.
    wordRound: {
      title: 'Stadt, Land, Fluss',
      sky: ['#0a1030', '#12204a', '#1c3460', '#2c4c72', '#5a5a7a', '#b0606a'],
      stars: ['#e8e2ff'],
      edge: '#5ad8ff',
      draw(pen, w, h, horizon, s, random, narrow) {
        pen.disc(w * 0.82, horizon - 40 * s, 9 * s, '#ffc23f')
        const mountain = (mx, mh, mw, body, snow) => {
          for (let i = 0; i < mh; i++) {
            const half = Math.round((i / mh) * mw)
            pen.rect(mx - half, horizon - mh + i, half * 2, 1, body)
            if (i < mh * 0.22) pen.rect(mx - half, horizon - mh + i, half * 2, 1, snow)
          }
        }
        mountain(w * 0.22, 62 * s, 40 * s, '#2a2f5a', '#e8e2ff')
        mountain(w * 0.42, 78 * s, 46 * s, '#343a6a', '#ffffff')
        mountain(w * 0.6, 54 * s, 36 * s, '#2a2f5a', '#e8e2ff')
        pen.rect(0, horizon - 10 * s, w, 10 * s, '#1a4a3a')
        for (let x = 0; x < w; x += 3) pen.rect(x, horizon - 10 * s - (x % 9 === 0 ? 3 : 1), 2, 3, '#2a6a4a')
        let rx = w * 0.42
        for (let y = horizon - 30 * s; y < horizon; y++) {
          const t = (y - (horizon - 30 * s)) / (30 * s)
          rx = w * 0.42 + Math.sin(t * 5) * 10 * s
          const half = 1 + t * 9 * s
          pen.rect(rx - half, y, half * 2, 1, '#2a8ad8')
          if (y % 3 === 0) pen.rect(rx - half / 2, y, half / 2, 1, '#9ad8ff')
        }
        skyline(pen, random, w * 0.72, w, horizon, h * 0.7, ['#16203a', '#1d2a48'], ['#ffd23f'])
        for (let tx = 8; tx < w * 0.12; tx += 8) {
          pen.rect(tx + 2, horizon - 6, 2, 6, '#3a2a1a')
          pen.rect(tx, horizon - 14, 6, 8, '#1f5a3a')
          pen.rect(tx + 1, horizon - 17, 4, 3, '#1f5a3a')
        }
      },
    },

    // Schätzduell: eine große Balkenwaage und ein Maßband am Horizont.
    estimationDuel: {
      title: 'Schätzduell',
      sky: ['#140818', '#24101c', '#3a1a1c', '#5a2a1c', '#7a3a1a', '#9a4a18'],
      stars: ['#ffe2c0'],
      edge: '#ffd23f',
      draw(pen, w, h, horizon, s, random, narrow) {
        const cx = w / 2
        skyline(pen, random, 0, w * 0.26, horizon, h, ['#20101a', '#2a141e'], ['#ffc23f'])
        skyline(pen, random, w * 0.74, w, horizon, h, ['#20101a', '#2a141e'], ['#ffc23f'])
        const top = horizon - 86 * s
        pen.rect(cx - 2, top, 4, horizon - top - 6, '#ffc23f')
        pen.rect(cx - 14 * s, horizon - 8, 28 * s, 4, '#b8862a')
        pen.rect(cx - 20 * s, horizon - 4, 40 * s, 4, '#ffc23f')
        pen.disc(cx, top, 4, '#ffe15a')
        const arm = 54 * s
        pen.line(cx - arm, top + 8, cx + arm, top - 6, '#ffe15a')
        pen.line(cx - arm, top + 9, cx + arm, top - 5, '#b8862a')
        const pan = (px, py, load) => {
          pen.line(px, py, px - 12 * s, py + 26 * s, '#b8862a')
          pen.line(px, py, px + 12 * s, py + 26 * s, '#b8862a')
          pen.rect(px - 15 * s, py + 26 * s, 30 * s, 3, '#ffc23f')
          pen.rect(px - 12 * s, py + 29 * s, 24 * s, 2, '#b8862a')
          for (let i = 0; i < load; i++) pen.rect(px - 10 * s + i * 7 * s, py + 26 * s - 6 * s, 6 * s, 6 * s, i % 2 ? '#3fd0ff' : '#ff6a5a')
        }
        pan(cx - arm, top + 8, 3)
        pan(cx + arm, top - 6, 2)
        pen.rect(0, horizon - 3, w, 3, '#ffd23f')
        for (let x = 0; x < w; x += 2) pen.rect(x, horizon - 3, 1, x % 10 === 0 ? 3 : 1, '#6b4a12')
      },
    },

    // Wer bin ich?: Bühne mit Vorhang, ein großes Neon-Fragezeichen im Spotlicht.
    whoAmI: {
      title: 'Wer bin ich?',
      sky: ['#05061e', '#0a0c30', '#111444', '#1a1a58', '#24206a', '#30247a'],
      stars: ['#e8e2ff', '#ff8ad0'],
      edge: '#ff3f86',
      draw(pen, w, h, horizon, s, random, narrow) {
        const cx = w / 2
        pen.beam(cx, 0, cx - 40 * s, cx + 40 * s, horizon, '#3a3488')
        const size = Math.max(2, Math.round(11 * s))
        const gx = Math.round(cx - (5 * size) / 2)
        const gy = horizon - 7 * size - 10
        glyph(pen, '?', gx + 3, gy + 3, size, '#4a1040')
        glyph(pen, '?', gx, gy, size, '#ff3f86')
        for (let i = 0; i < 8; i++)
          glyph(pen, '?', random() * (w - 10), random() * (horizon * 0.5), 1, i % 2 ? '#6b5aa8' : '#9ad8ff')
        const curtain = (x0, dir) => {
          for (let i = 0; i < w * 0.16; i++) {
            const x = dir > 0 ? x0 + i : x0 - i
            const drop = horizon - (i / (w * 0.16)) * 30 * s
            pen.rect(x, 0, 1, drop, i % 6 < 3 ? '#8a1028' : '#6a0c20')
          }
          pen.rect(dir > 0 ? x0 : x0 - w * 0.16, 0, w * 0.16, 6, '#ffd23f')
        }
        curtain(0, 1)
        curtain(w, -1)
        pen.rect(0, 0, w, 4, '#6a0c20')
      },
    },

    // Undercover: Film-noir-Stadt im Regen, Mond mit Hut-Silhouette.
    undercover: {
      title: 'Undercover',
      sky: ['#030a0c', '#061214', '#0a1a1c', '#0e2224', '#122a2a', '#16322e'],
      stars: null,
      edge: '#3fffb0',
      draw(pen, w, h, horizon, s, random, narrow) {
        const cx = w / 2
        const r = 34 * s
        const cy = horizon - 56 * s
        pen.disc(cx, cy, r, '#c8e8d8')
        pen.disc(cx - r * 0.3, cy - r * 0.2, r * 0.18, '#a8c8b8')
        pen.disc(cx + r * 0.35, cy + r * 0.3, r * 0.12, '#a8c8b8')
        const ink = '#030a0c'
        const top = cy - 4 * s
        pen.rect(cx - 9 * s, top, 18 * s, 10 * s, ink)
        pen.rect(cx - 10 * s, top + 3 * s, 20 * s, 7 * s, ink)
        pen.rect(cx - 2 * s, top, 4 * s, 2 * s, '#c8e8d8')
        pen.rect(cx - 10 * s, top + 7 * s, 20 * s, 2 * s, '#16322e')
        pen.rect(cx - 20 * s, top + 10 * s, 40 * s, 3 * s, ink)
        pen.rect(cx - 7 * s, top + 13 * s, 14 * s, 11 * s, ink)
        for (let y = top + 22 * s; y < horizon; y++) {
          const half = Math.min(9 * s + (y - top - 22 * s) * 0.9, 26 * s)
          pen.rect(cx - half, y, half * 2, 1, ink)
        }
        pen.line(cx, top + 24 * s, cx - 6 * s, horizon, '#16322e')
        let x = 0
        while (x < w) {
          const bw = 10 + Math.floor(random() * 14)
          const bh = 30 + Math.floor(random() * 60) * s
          if (Math.abs(x + bw / 2 - cx) > 44 * s) {
            pen.rect(x, horizon - bh, bw, bh, '#040e10')
            for (let wy = horizon - bh + 4; wy < horizon - 3; wy += 5)
              for (let wx = x + 2; wx < x + bw - 2; wx += 4)
                if (random() < 0.12) pen.rect(wx, wy, 2, 3, random() < 0.8 ? '#ffd23f' : '#3fffb0')
          }
          x += bw + 1
        }
        for (let i = 0; i < (w * horizon) / 90; i++) {
          const rx = random() * w
          const ry = random() * horizon
          pen.line(rx, ry, rx - 2, ry + 5, '#2a4a50')
        }
      },
    },

    // Zeichnen und Raten: Staffelei mit Kritzelbild, Buntstifte als Hochhäuser.
    drawing: {
      title: 'Zeichnen und Raten',
      sky: ['#081028', '#0c1a38', '#122648', '#1a3458', '#264468', '#345478'],
      stars: ['#ffffff', '#ffd23f'],
      edge: '#ff8ad0',
      draw(pen, w, h, horizon, s, random, narrow) {
        const cx = w / 2
        for (const [px, py, c] of [
          [0.15, 0.2, '#ff3f86'],
          [0.8, 0.15, '#3fd0ff'],
          [0.3, 0.42, '#ffd23f'],
          [0.7, 0.38, '#3fffb0'],
        ]) {
          pen.disc(w * px, horizon * py, 5 * s, c)
          pen.plot(w * px + 7 * s, horizon * py + 3, c)
          pen.plot(w * px - 6 * s, horizon * py - 4, c)
        }
        const cw = 84 * s
        const ch = 60 * s
        const top = horizon - ch - 22 * s
        pen.line(cx - cw * 0.4, horizon, cx - 6, top - 6, '#8a5a2a')
        pen.line(cx + cw * 0.4, horizon, cx + 6, top - 6, '#8a5a2a')
        pen.line(cx, top + ch, cx, horizon, '#8a5a2a')
        pen.rect(cx - cw / 2 - 2, top - 2, cw + 4, ch + 4, '#8a5a2a')
        pen.rect(cx - cw / 2, top, cw, ch, '#f4f0ff')
        const hx = cx - 18 * s
        const hy = top + ch - 12 * s
        pen.line(hx, hy, hx + 20 * s, hy, '#1f63b8')
        pen.line(hx, hy, hx, hy - 18 * s, '#1f63b8')
        pen.line(hx + 20 * s, hy, hx + 20 * s, hy - 18 * s, '#1f63b8')
        pen.line(hx - 3, hy - 17 * s, hx + 10 * s, hy - 30 * s, '#ff3f5a')
        pen.line(hx + 10 * s, hy - 30 * s, hx + 23 * s, hy - 17 * s, '#ff3f5a')
        pen.disc(cx + 22 * s, top + 14 * s, 6 * s, '#ffc23f')
        pen.line(cx + 4 * s, top + ch - 8 * s, cx + 36 * s, top + ch - 14 * s, '#2a9a4a')
        pen.rect(cx - cw / 2 - 6, top + ch + 2, cw + 12, 3, '#6a4020')
        const pencil = (px, ph, c) => {
          pen.rect(px, horizon - ph, 10, ph, c)
          pen.rect(px + 3, horizon - ph, 2, ph, '#ffffff33')
          pen.rect(px, horizon - ph - 4, 10, 4, '#c8c0e8')
          pen.rect(px, horizon - ph - 9, 10, 5, '#ff8ad0')
        }
        let x = 4
        for (const c of ['#ffc23f', '#3fd0ff', '#ff3f5a', '#3fffb0'].slice(0, narrow ? 1 : 4)) {
          const ph = (30 + random() * 40) * s
          pencil(x, ph, c)
          pencil(w - x - 10, ph * 0.9, c)
          x += 14
        }
      },
    },

    // Bluff: Spieltisch mit aufgefächerten Karten und Chipstapeln.
    bluff: {
      title: 'Bluff',
      sky: ['#03100a', '#061a10', '#0a2416', '#0e301c', '#123c22', '#184a28'],
      stars: ['#ffd23f', '#e8ffe2'],
      edge: '#ffd23f',
      draw(pen, w, h, horizon, s, random, narrow) {
        const cx = w / 2
        const card = (x, y, pip) => {
          const cw = 30 * s
          const ch = 44 * s
          pen.rect(x - 1, y - 1, cw + 2, ch + 2, '#0a1a10')
          pen.rect(x, y, cw, ch, '#f4f0ff')
          const red = pip === 'heart' || pip === 'diamond'
          const c = red ? '#ff3f5a' : '#120a2e'
          const mx = x + cw / 2
          const my = y + ch / 2
          const r = 7 * s
          if (pip === 'diamond')
            for (let i = -r; i <= r; i++) pen.rect(mx - (r - Math.abs(i)), my + i, (r - Math.abs(i)) * 2, 1, c)
          else if (pip === 'spade') {
            pen.disc(mx - r * 0.45, my + r * 0.2, r * 0.55, c)
            pen.disc(mx + r * 0.45, my + r * 0.2, r * 0.55, c)
            for (let i = 0; i < r; i++) pen.rect(mx - i, my - r + i * 0.9, i * 2, 1, c)
            pen.rect(mx - 1, my + r * 0.3, 2, r * 0.9, c)
            pen.rect(mx - 3, my + r * 1.1, 6, 2, c)
          } else {
            pen.disc(mx - r * 0.45, my - r * 0.2, r * 0.55, c)
            pen.disc(mx + r * 0.45, my - r * 0.2, r * 0.55, c)
            for (let i = 0; i < r; i++) pen.rect(mx - (r - i), my + i * 0.9, (r - i) * 2, 1, c)
          }
          pen.rect(x + 2, y + 2, 3, 4, c)
          pen.rect(x + cw - 5, y + ch - 6, 3, 4, c)
        }
        const base = horizon - 56 * s
        card(cx - 50 * s, base + 8 * s, 'spade')
        card(cx - 15 * s, base, 'heart')
        card(cx + 20 * s, base + 8 * s, 'diamond')
        const chips = (x, n) => {
          for (let i = 0; i < n; i++) {
            const c = ['#ff3f5a', '#1f63b8', '#ffd23f', '#e8e2ff'][i % 4]
            pen.rect(x, horizon - 4 - i * 4, 16, 3, c)
            pen.rect(x + 3, horizon - 4 - i * 4, 2, 3, '#ffffff')
            pen.rect(x + 11, horizon - 4 - i * 4, 2, 3, '#ffffff')
          }
        }
        let x = 6
        for (let i = 0; i < (narrow ? 1 : 4); i++) {
          chips(x, 4 + Math.floor(random() * 10 * s))
          chips(w - x - 16, 3 + Math.floor(random() * 10 * s))
          x += 20
        }
      },
    },

    // Musikquiz: Schallplatte statt Sonne, Equalizer-Säulen und Boxen.
    musicQuiz: {
      title: 'Musikquiz',
      sky: ['#0a0418', '#140826', '#200c36', '#2e0e44', '#401052', '#56125e'],
      stars: ['#ff8ad0', '#9ad8ff', '#e8e2ff'],
      edge: '#3fd0ff',
      draw(pen, w, h, horizon, s, random, narrow) {
        const cx = w / 2
        const r = 50 * s
        const cy = horizon - 12 * s
        pen.disc(cx, cy, r, '#120a1e', horizon)
        for (let rr = r - 4; rr > r * 0.4; rr -= 4) pen.ring(cx, cy, rr, 1, '#2a1a3e', horizon)
        pen.disc(cx, cy, r * 0.32, '#ff3f86', horizon)
        pen.disc(cx, cy, 2, '#0a0418', horizon)
        pen.line(cx - r * 0.7, cy - r * 0.7, cx - r * 0.3, cy - r * 0.5, '#e8e2ff')
        for (let i = 0; i < 6; i++)
          glyph(pen, 'note', 10 + random() * (w - 20), 6 + random() * horizon * 0.4, 1 + (i % 2), i % 2 ? '#ff8ad0' : '#9ad8ff')
        const eq = (from, to) => {
          for (let x = from; x < to; x += 7) {
            const n = 3 + Math.floor(random() * 10 * s)
            for (let i = 0; i < n; i++) {
              const c = i > 9 ? '#ff3f5a' : i > 6 ? '#ffd23f' : '#3fffb0'
              pen.rect(x, horizon - 4 - i * 4, 5, 3, c)
            }
          }
        }
        eq(4, w * 0.28)
        eq(w * 0.74, w - 4)
        for (const bx of [w * 0.29, w * 0.68]) {
          pen.rect(bx, horizon - 30 * s, 16 * s, 30 * s, '#1a1028')
          pen.ring(bx + 8 * s, horizon - 10 * s, 6 * s, 2, '#5a4a7a')
          pen.disc(bx + 8 * s, horizon - 24 * s, 3 * s, '#5a4a7a')
        }
      },
    },

    // Reaktion: Startampel, Blitze und Geschwindigkeitsstreifen.
    reaction: {
      title: 'Reaktion',
      sky: ['#0c0410', '#18061a', '#260a22', '#3a0e24', '#521424', '#6e1c20'],
      stars: ['#ffd23f'],
      edge: '#3fff6a',
      draw(pen, w, h, horizon, s, random, narrow) {
        const cx = w / 2
        for (let i = 0; i < 14; i++) {
          const y = 10 + random() * horizon * 0.8
          const x = random() * w
          pen.rect(x, y, 12 + random() * 30, 1, '#5a2040')
        }
        const bolt = (x, y, size, c) => {
          const pts = [
            [0, 0],
            [-4, 8],
            [0, 8],
            [-3, 16],
            [5, 5],
            [1, 5],
            [4, 0],
          ]
          for (let i = 0; i < pts.length - 1; i++)
            pen.line(x + pts[i][0] * size, y + pts[i][1] * size, x + pts[i + 1][0] * size, y + pts[i + 1][1] * size, c)
        }
        bolt(w * 0.15, horizon * 0.15, 2, '#ffd23f')
        bolt(w * 0.85, horizon * 0.2, 2, '#ffd23f')
        const lw = 26 * s
        const lh = 74 * s
        const top = horizon - lh - 20 * s
        pen.rect(cx - 3, top + lh, 6, horizon - top - lh, '#2a2030')
        pen.rect(cx - lw / 2 - 3, top - 3, lw + 6, lh + 6, '#0a0410')
        pen.rect(cx - lw / 2, top, lw, lh, '#2a2030')
        const lamp = 9 * s
        ;[
          ['#ff3f5a', '#5a1a20'],
          ['#ffd23f', '#5a4a1a'],
          ['#3fff6a', '#1a5a2a'],
        ].forEach(([on, off], i) => {
          const ly = top + 12 * s + i * 24 * s
          pen.disc(cx, ly, lamp, i === 2 ? on : off)
          if (i === 2) pen.disc(cx - 3, ly - 3, 2, '#e8ffe2')
        })
        skyline(pen, random, 0, w * 0.3, horizon, h * 0.6, ['#1a0812', '#220a16'], ['#ff8ad0'])
        skyline(pen, random, w * 0.7, w, horizon, h * 0.6, ['#1a0812', '#220a16'], ['#ff8ad0'])
      },
    },

    // Tabu: große Sprechblase, das verbotene Wort ist durchgestrichen.
    taboo: {
      title: 'Tabu',
      sky: ['#0e0418', '#1a0622', '#28082c', '#380a32', '#4a0c36', '#600e38'],
      stars: ['#e8e2ff', '#ffb3bb'],
      edge: '#ff3f5a',
      draw(pen, w, h, horizon, s, random, narrow) {
        const cx = w / 2
        skyline(pen, random, 0, w * 0.28, horizon, h, ['#160c26', '#1d102e'], ['#ffd23f', '#ff8ad0'])
        skyline(pen, random, w * 0.72, w, horizon, h, ['#160c26', '#1d102e'], ['#ffd23f', '#ff8ad0'])
        const bubble = (x, y, bw, bh, tailLeft) => {
          pen.rect(x + 2, y, bw - 4, bh, '#f4f0ff')
          pen.rect(x, y + 2, bw, bh - 4, '#f4f0ff')
          for (let i = 0; i < 8 * s; i++)
            pen.rect(tailLeft ? x + 8 * s : x + bw - 14 * s, y + bh + i, 6 * s - i * 0.7, 1, '#f4f0ff')
        }
        const bw = 104 * s
        const bh = 52 * s
        const bx = cx - bw / 2
        const by = horizon - bh - 26 * s
        bubble(bx, by, bw, bh, true)
        for (let row = 0; row < 3; row++) {
          const ly = by + 10 * s + row * 14 * s
          const len = [0.7, 0.5, 0.62][row] * (bw - 20 * s)
          pen.rect(bx + 10 * s, ly, len, 5 * s, row === 1 ? '#ff3f5a' : '#9a92c0')
          if (row === 1) pen.rect(bx + 6 * s, ly + 2 * s, len + 8 * s, 2, '#120a2e')
        }
        const sx = bx + bw - 30 * s
        const sy = by + bh / 2 - 10 * s
        pen.disc(sx + 10 * s, sy + 10 * s, 12 * s, '#ff3f5a')
        pen.disc(sx + 10 * s, sy + 10 * s, 9 * s, '#f4f0ff')
        pen.line(sx + 3 * s, sy + 3 * s, sx + 17 * s, sy + 17 * s, '#ff3f5a')
        pen.line(sx + 4 * s, sy + 3 * s, sx + 17 * s, sy + 16 * s, '#ff3f5a')
        bubble(w * 0.1, horizon * 0.12, 30 * s, 14 * s, false)
        bubble(w * 0.75, horizon * 0.2, 28 * s, 13 * s, true)
      },
    },

    // Bildzoom: große Lupe über einem grob verpixelten Bild, Bilderrahmen am Himmel.
    pictureZoom: {
      title: 'Bildzoom',
      sky: ['#040a1e', '#081430', '#0e1e42', '#162a54', '#203866', '#2c4678'],
      stars: ['#e8e2ff', '#9ad8ff'],
      edge: '#9ad8ff',
      draw(pen, w, h, horizon, s, random, narrow) {
        const cx = w / 2
        skyline(pen, random, 0, w * 0.26, horizon, h, ['#0c1430', '#121c3e'], ['#ffd23f'])
        skyline(pen, random, w * 0.74, w, horizon, h, ['#0c1430', '#121c3e'], ['#ffd23f'])
        for (const [fx, fy] of [
          [0.12, 0.14],
          [0.84, 0.1],
          [0.22, 0.4],
          [0.75, 0.42],
        ]) {
          pen.rect(w * fx - 1, horizon * fy - 1, 16 * s + 2, 12 * s + 2, '#b8862a')
          pen.rect(w * fx, horizon * fy, 16 * s, 12 * s, '#3a5a8a')
          pen.rect(w * fx, horizon * fy + 7 * s, 16 * s, 5 * s, '#2a6a4a')
        }
        const r = 34 * s
        const cy = horizon - r - 22 * s
        const block = Math.max(3, Math.round(8 * s))
        const palette = ['#ffc23f', '#ff6a5a', '#3fd0ff', '#2a8ad8', '#3fffb0', '#ff8ad0', '#ffe15a']
        for (let y = cy - r; y < cy + r; y += block)
          for (let x = cx - r; x < cx + r; x += block) {
            const c = palette[Math.floor(random() * palette.length)]
            for (let yy = y; yy < y + block; yy++) {
              const half = Math.sqrt(Math.max(0, r * r - (yy - cy) ** 2))
              const a = Math.max(x, cx - half)
              const b = Math.min(x + block, cx + half)
              if (b > a) pen.rect(a, yy, b - a, 1, c)
            }
          }
        pen.ring(cx, cy, r + 5, 6, '#c8c0e8')
        pen.ring(cx, cy, r + 5, 2, '#6b5aa8')
        for (let i = 0; i < 26 * s; i++) pen.rect(cx + (r + 1) * 0.7 + i, cy + (r + 1) * 0.7 + i, 6, 6, '#8a5a2a')
      },
    },

    // Tower Defense: Burg mit Zinnen, Fahnen in Rot und Blau, Gewitterhimmel.
    towerDefense: {
      title: 'Tower Defense',
      sky: ['#100608', '#1c0a0c', '#2c0e0e', '#40140e', '#58200e', '#70300e'],
      stars: null,
      edge: '#ff9a3f',
      draw(pen, w, h, horizon, s, random, narrow) {
        const cx = w / 2
        for (let i = 0; i < 5; i++) {
          const x = random() * w
          pen.rect(x, 8 + random() * 30, 30 + random() * 50, 6, '#2a1016')
        }
        const tower = (x, tw, th, flag) => {
          pen.rect(x, horizon - th, tw, th, '#4a3a50')
          for (let i = 0; i < tw; i += 4) pen.rect(x + i, horizon - th - 4, 2, 4, '#4a3a50')
          for (let y = horizon - th + 4; y < horizon; y += 6)
            for (let bx = x + ((y / 6) % 2 ? 0 : 3); bx < x + tw; bx += 6) pen.rect(bx, y, 5, 1, '#2a1e2a')
          pen.rect(x + tw / 2 - 1, horizon - th * 0.6, 2, 4, '#ffc23f')
          if (flag) {
            pen.rect(x + tw / 2, horizon - th - 18, 1, 14, '#c8c0e8')
            pen.rect(x + tw / 2 + 1, horizon - th - 18, 9, 6, flag)
          }
        }
        const ww = 80 * s
        pen.rect(cx - ww / 2, horizon - 34 * s, ww, 34 * s, '#443450')
        for (let i = 0; i < ww; i += 6) pen.rect(cx - ww / 2 + i, horizon - 38 * s, 3, 4, '#443450')
        tower(cx - ww / 2 - 12 * s, 18 * s, 64 * s, '#ff3f5a')
        tower(cx + ww / 2 - 6 * s, 18 * s, 64 * s, '#3f8aff')
        tower(cx - 10 * s, 20 * s, 80 * s, '#ffd23f')
        pen.rect(cx - 10 * s, horizon - 22 * s, 20 * s, 22 * s, '#120a0c')
        for (let x = cx - 9 * s; x < cx + 10 * s; x += 3) pen.rect(x, horizon - 22 * s, 1, 22 * s, '#5a4a3a')
        tower(w * 0.06, 12, 30 * s, '#ff3f5a')
        tower(w * 0.94 - 12, 12, 30 * s, '#3f8aff')
        pen.line(w * 0.25, 4, w * 0.22, 30, '#ffe15a')
        pen.line(w * 0.22, 30, w * 0.26, 34, '#ffe15a')
        pen.line(w * 0.26, 34, w * 0.23, 54, '#ffe15a')
      },
    },

    // Minispiele: eine Spielhalle mit Automaten, jeder Bildschirm in einer anderen Farbe.
    miniGames: {
      title: 'Minispiele (gemeinsam)',
      sky: ['#08041a', '#100626', '#1a0834', '#260a42', '#340c4e', '#440e5a'],
      stars: ['#e8e2ff', '#3fffb0', '#ff8ad0'],
      edge: '#ff2f8e',
      draw(pen, w, h, horizon, s, random, narrow) {
        const cab = (x, cw, ch, screen) => {
          pen.rect(x, horizon - ch, cw, ch, '#1a1030')
          pen.rect(x - 2, horizon - ch, cw + 4, ch * 0.16, '#2a1850')
          pen.rect(x + 2, horizon - ch + 1, cw - 4, ch * 0.12, screen)
          pen.rect(x + 3, horizon - ch * 0.78, cw - 6, ch * 0.34, '#05030c')
          pen.rect(x + 5, horizon - ch * 0.74, cw - 10, ch * 0.26, screen)
          for (let i = 0; i < 3; i++)
            pen.rect(x + 7 + random() * (cw - 16), horizon - ch * 0.72 + random() * ch * 0.18, 2, 2, '#05030c')
          pen.rect(x - 1, horizon - ch * 0.42, cw + 2, ch * 0.08, '#2a1850')
          pen.rect(x + cw * 0.3, horizon - ch * 0.47, 2, 4, '#c8c0e8')
          pen.rect(x + cw * 0.3 - 1, horizon - ch * 0.5, 4, 3, '#ff3f5a')
          pen.rect(x + cw * 0.62, horizon - ch * 0.44, 3, 2, '#ffd23f')
          pen.rect(x + cw * 0.76, horizon - ch * 0.44, 3, 2, '#3fd0ff')
        }
        const screens = ['#3fffb0', '#ff3f86', '#ffd23f', '#3fd0ff', '#ff9a3f', '#b88aff']
        const cw = 26 * s
        const big = 40 * s
        const cx = w / 2
        cab(cx - big / 2, big, 96 * s, '#ff3f86')
        let i = 0
        for (let x = cx - big / 2 - cw - 8; x > -cw; x -= cw + 8) cab(x, cw, 62 * s, screens[i++ % 6])
        for (let x = cx + big / 2 + 8; x < w; x += cw + 8) cab(x, cw, 62 * s, screens[i++ % 6])
        pen.rect(0, 6, w, 3, '#ff2f8e')
        for (let x = 0; x < w; x += 6) pen.rect(x, 9, 2, 2, x % 12 ? '#ffd23f' : '#3fd0ff')
      },
    },
  }

  window.GAME_STAGES = GAMES
  window.paintGameStage = (paint, game, width, height, horizonShare) => {
    const def = GAMES[game]
    const pen = makePen(paint)
    const random = randomFrom(11 + game.length * 7)
    const horizon = Math.round(height * horizonShare)
    const s = Math.min(1, width / 180)
    sky(pen, width, horizon, def.sky, random, def.stars)
    def.draw(pen, width, height, horizon, s, random, width < 200)
    floor(pen, width, height, horizon, def.edge)
  }
})()
