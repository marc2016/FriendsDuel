// Mockup of the redesigned host settings (issue: Spielleiter-Einstellungen). Pixel icons on an 8×8 grid.
const ICONS = {
  raum: ['..####..','.#....#.','#......#','########','#.##...#','#.##.#.#','#.##...#','########'],
  playlist: ['........','####....','........','######.#','.......#','######.#','......##','........'],
  spiele: ['........','.######.','#..##..#','#.####.#','#..##.##','#......#','.##..##.','........'],
  spieler: ['..###...','..###...','...#....','.#####..','#.###.#.','..#.#...','..#.#...','.##.##..'],
  punkte: ['...#....','...#....','..###...','#######.','.#####..','..###...','.##.##..','.#...#..'],
  inhalt: ['######..','#....##.','#.##..#.','#.....#.','#.###.#.','#.....#.','#.##..#.','#######.'],
  zeit: ['..###...','.#...#..','#..#..#.','#..#..#.','#...#.#.','#.....#.','.#...#..','..###...'],
  regeln: ['.#####..','#.....#.','#.##..#.','#.....#.','#.###.#.','#.....#.','.#####..','...##...'],
  x: ['#.....#','.#...#.','..#.#..','...#...','..#.#..','.#...#.','#.....#'],
}
const px = (name, size = 24, color = 'currentColor') => {
  const g = ICONS[name]
  const w = g[0].length, h = g.length
  let r = ''
  g.forEach((line, y) => [...line].forEach((c, x) => { if (c === '#') r += `<rect x="${x}" y="${y}" width="1.02" height="1.02"/>` }))
  return `<svg width="${size}" height="${size * h / w}" viewBox="0 0 ${w} ${h}" fill="${color}" shape-rendering="crispEdges">${r}</svg>`
}
const q = new URLSearchParams(location.search)
const view = q.get('v') || 'desk', sec = q.get('s') || 'spiele', open = (q.get('open') || 'inhalt').split(',')
document.body.className = view
const phone = view === 'phone'
const ROUNDS = ['Umfragebrett', 'Mehrheit gewinnt', 'Schätzduell', 'Undercover', 'Wer bin ich?']
const SECTIONS = [['raum', 'Raum'], ['playlist', 'Playlist', 5], ['spiele', 'Spiele'], ['spieler', 'Spieler', 4], ['punkte', 'Punkte']]

const stepper = (v) => `<div class="stepper"><b>−</b><span>${v}</span><b>+</b></div>`
const row = (lab, ctl, small) => `<div class="row"><div class="lab">${lab}${small ? `<small>${small}</small>` : ''}</div>${ctl}</div>`
const group = (icon, title, sum, rows, cls = '') => {
  const isOpen = !phone || open.includes(icon)
  return `<section class="group ${cls}"><h2>${px(icon, 20)}${title}${!isOpen || !phone ? `<span class="sum">${isOpen ? '' : sum}</span>` : ''}${phone ? `<span style="color:var(--muted-foreground)">${isOpen ? '▾' : '▸'}</span>` : ''}</h2>${isOpen ? rows : ''}</section>`
}

function nav() {
  return `<nav class="nav" aria-label="Bereiche">${SECTIONS.map(([id, name, badge]) => {
    const on = id === sec, isGames = id === 'spiele'
    const cls = on && !(isGames && !phone) ? 'on' : on && isGames ? 'parent' : ''
    let h = `<div class="item ${cls}">${px(id, phone ? 28 : 24)}<span>${name}</span>${badge ? `<span class="badge">${badge}</span>` : ''}</div>`
    if (isGames && !phone && sec === 'spiele') {
      h += `<div class="sub">${ROUNDS.map((r, i) => `<div class="item ${i === 0 ? 'on' : ''}"><span class="num">${i + 1}</span>${r}</div>`).join('')}</div>`
    }
    return h
  }).join('')}</nav>`
}

function games() {
  const chips = phone ? `<div class="rounds">${ROUNDS.map((r, i) => `<div class="chip ${i === 0 ? 'on' : ''}"><span class="n">${i + 1}</span>${i === 0 ? r : ''}</div>`).join('')}</div>` : ''
  const title = `<div class="title"><div><div class="kicker">Runde 1 von 5</div><div class="big">Umfragebrett</div><div class="desc">Teams raten die häufigsten Antworten einer Umfrage.</div></div></div>`
  return chips + title + `<div class="grid">` +
    group('inhalt', 'Inhalt', '3 Fragen · Ganzer Katalog', [
      row('Fragen', stepper(3)),
      row('Kategorie', `<div class="select"><span>Ganzer Katalog</span><span>▾</span></div>`),
      row('Antworten', `<div class="seg"><i>5</i><i>6</i><i>8</i><i class="on">Alle</i></div>`, phone ? '' : 'auf dem Brett'),
    ].join('')) +
    group('zeit', 'Zeiten', '15 · 25 · 40 · 60 s', [
      row('Buzzern', stepper('15 s')),
      row('Antwort im Duell', stepper('25 s')),
      row('Zug im Teamspiel', stepper('40 s')),
      row('Klauen', stepper('60 s')),
    ].join('')) +
    group('regeln', 'Regeln', 'Klauen an', [
      row('Klauen erlaubt', `<div class="toggle on"></div>`, 'Das andere Team darf nach drei Fehlern einen Treffer stehlen.'),
    ].join(''), 'wide') +
    `</div>`
}

function raum() {
  return `<div class="title"><div><div class="big">Raum</div><div class="desc">So kommen die Freunde rein.</div></div></div><div class="grid">` +
    group('raum', 'Einladen', '', `<div style="display:flex;gap:16px;align-items:center${phone ? ';flex-direction:column' : ''}"><div class="qr">${qr()}</div><div style="display:flex;flex-direction:column;gap:8px"><div class="code-big">K7QX</div><div class="link">friendsduel.de/raum/K7QX</div><div style="display:flex;gap:8px"><button class="btn">Link kopieren</button></div></div></div>`, 'wide') +
    group('spieler', 'Plätze', '8 Plätze', row('Spielerplätze', stepper(8), '2 bis 12')) +
    group('x', 'Raum schließen', '', `<div class="row"><div class="lab" style="font-size:16px;color:var(--muted-foreground)">Beendet den Abend für alle.</div><button class="btn danger">Schließen…</button></div>`) +
    `</div>`
}
function qr() {
  let s = '', seed = 7
  for (let y = 0; y < 25; y++) for (let x = 0; x < 25; x++) {
    const finder = (a, b) => x >= a && x < a + 7 && y >= b && y < b + 7
    let on
    if (finder(0, 0) || finder(18, 0) || finder(0, 18)) {
      const fx = x < 7 ? x : x - 18, fy = y < 7 ? y : y - 18
      on = fx === 0 || fx === 6 || fy === 0 || fy === 6 || (fx >= 2 && fx <= 4 && fy >= 2 && fy <= 4)
    } else { seed = (seed * 9301 + 49297) % 233280; on = seed / 233280 > 0.55 }
    if (on) s += `<rect x="${x}" y="${y}" width="1" height="1"/>`
  }
  return `<svg viewBox="0 0 25 25" width="100%" height="100%" fill="#0b0716" shape-rendering="crispEdges">${s}</svg>`
}

const content = sec === 'raum' ? raum() : games()
const foot = sec === 'spiele'
  ? `<div class="foot"><span class="note">● 2 ${phone ? 'neu' : 'Änderungen'}</span><button class="btn ghost">Verwerfen</button><button class="btn gold">Übernehmen</button></div>`
  : `<div class="foot"><span class="note" style="color:var(--bot)">✓ Alles gespeichert</span></div>`
document.getElementById('app').innerHTML = `<div class="backdrop"><div class="lobby-ghost">${phone ? '' : ''}</div></div>
<div class="dialog" role="dialog" aria-label="Einstellungen">
  <header class="head"><h1>${px('regeln', phone ? 22 : 28, 'var(--gold)')}Spielleitung</h1>${phone ? '' : '<span class="code">K7QX</span>'}<button class="btn x" aria-label="Schließen">${px('x', 18)}</button></header>
  <div class="body">${nav()}<main class="main">${content}${foot}</main></div>
</div>`
