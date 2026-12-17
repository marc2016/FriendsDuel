const { drawSprite, drawStage } = window.Pixel

const A = (hair, hairColour, skin, topColour, extras = []) => ({ hair, hairColour, skin, topColour, extras })
const RED = [
  { name: 'Anna', a: A('LONG', 'BROWN', 'LIGHT', 'NAVY') },
  { name: 'Carla', a: A('AFRO', 'DARK_BROWN', 'BROWN', 'PURPLE') },
  { name: 'Emil', a: A('CAP', 'BLOND', 'BEIGE', 'ORANGE', ['SUNGLASSES']) },
]
const BLUE = [
  { name: 'Ben', a: A('SHORT', 'DARK_BROWN', 'TAN', 'TEAL', ['BEARD']) },
  { name: 'Dennis', a: A('TOP_HAT', 'GREY', 'PORCELAIN', 'WHITE', ['GLASSES']) },
  { name: 'Fiona', a: A('BUN', 'PINK', 'DEEP', 'GOLD') },
]

const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild }
const pad = (n) => String(n).padStart(5, '0')

function stage(el, w, h, unit, opts) {
  const c = drawStage(w, h, opts)
  c.className = 'stage-canvas'
  c.style.width = w * unit + 'px'; c.style.height = h * unit + 'px'
  el.prepend(c)
}

function side(team, players, { score, lead, unit = 7, happy } = {}) {
  const el = h(`<section class="side ${team}">
    <div class="figs"></div>
    <div class="riser px"></div>
    <div class="plate px">
      <span class="plate-name">${team === 'red' ? 'ROT' : 'BLAU'}</span>
      ${score !== undefined ? `<span class="plate-score">${pad(score)}</span>` : `<span class="plate-count">${players.length} SPIELER</span>`}
    </div>
  </section>`)
  const figs = el.querySelector('.figs')
  for (const p of players) {
    const f = h(`<div class="fig ${p.name === lead ? 'lead' : ''}"><div class="fig-name">${p.name.toUpperCase()}</div></div>`)
    f.append(drawSprite(p.a, team === 'red' ? 'RED' : 'BLUE', p.name === happy ? 'happy' : 'idle', unit))
    figs.append(f)
  }
  return el
}

function header(center) {
  return h(`<header class="hdr">
    <div class="logo"><span class="l1">FRIENDS</span><span class="l2">DUEL</span></div>
    <div class="hdr-center">${center}</div>
    <div class="hdr-room px"><span>RAUM</span><b>H9X4K</b></div>
  </header>`)
}

function tvBoard() {
  const tv = h('<div class="tv"></div>')
  stage(tv, 320, 180, 6, { horizon: 0.66 })
  tv.append(header('<span class="kicker">RUNDE 2 / 5</span><span class="hdr-title">UMFRAGEBRETT</span>'))
  tv.append(side('red', RED, { score: 120, lead: 'Anna', happy: 'Anna' }))
  tv.append(side('blue', BLUE, { score: 85, lead: 'Ben' }))
  const slots = [[1, 'Akku leer', 34], [2], [3, 'Unter der Dusche', 18], [4], [5], [6]]
  tv.append(h(`<main class="center">
    <div class="q-meta"><span>FRAGE 1/3</span><span class="duel"><em class="r">ANNA</em> VS <em class="b">BEN</em></span><span class="live blink">&#9654; BUZZER FREI</span></div>
    <div class="q-card px"><p>Nenne eine Ausrede, warum man nicht ans Telefon gegangen ist</p></div>
    <ol class="board">${slots.map((s) => `<li class="tile px ${s.length > 1 ? 'open' : ''}"><span class="tile-no px">${s[0]}</span>${s.length > 1 ? `<span class="tile-text">${s[1]}</span><span class="tile-pts">${s[2]}</span>` : '<span class="tile-hidden"></span>'}</li>`).join('')}</ol>
    <div class="status px">
      <div class="strikes"><span class="lbl">STRIKES</span><i class="on">X</i><i>X</i><i>X</i></div>
      <div class="pot"><span class="lbl">TOPF</span><b>00052</b></div>
      <div class="timer"><span class="lbl">ZEIT</span><div class="segs">${Array.from({ length: 10 }, (_, i) => `<i class="${i < 7 ? 'on' : ''}"></i>`).join('')}</div><b>12</b></div>
    </div>
  </main>`))
  return tv
}

function tvLobby() {
  const tv = h('<div class="tv lobby"></div>')
  stage(tv, 320, 180, 6, { horizon: 0.66, sunR: 44 })
  const hd = header('<span class="kicker">HEUTE ABEND</span><span class="hdr-title">GLEICH GEHT\'S LOS</span>')
  hd.querySelector('.logo').style.visibility = 'hidden'
  tv.append(hd)
  tv.append(side('red', RED))
  tv.append(side('blue', BLUE))
  tv.append(h(`<main class="center lobby">
    <div class="big-logo"><span class="l1">FRIENDS</span><span class="l2">DUEL</span></div>
    <div class="join px">
      <div class="join-steps"><div><b>1</b>HANDY ZÜCKEN</div><div><b>2</b>SEITE ÖFFNEN</div><div><b>3</b>CODE EINGEBEN</div></div>
      <div class="join-code">${'H9X4K'.split('').map((c) => `<span class="key px">${c}</span>`).join('')}</div>
      <div class="join-url">game.friendsduel.de/r/H9X4K</div>
    </div>
    <div class="press blink">&#9654; WARTET AUF DEN RAUM-ADMIN &#9664;</div>
    <div class="ready">6 SPIELER BEREIT</div>
  </main>`))
  return tv
}

function phone() {
  const ph = h('<div class="ph"></div>')
  stage(ph, 130, 282, 3, { horizon: 0.86, sunR: 30 })
  const slots = [[1, 'Akku leer', 34], [2], [3, 'Dusche', 18], [4], [5], [6]]
  ph.append(h(`<div class="ph-ui">
    <div class="ph-top">
      <div class="ph-score px"><div class="r"><span>ROT</span><b>00120</b></div><div class="b"><span>BLAU</span><b>00085</b></div></div>
      <button class="ph-icon px" aria-label="Menü"><i></i><i></i><i></i></button>
    </div>
    <div class="ph-meta"><span>RUNDE 2/5 · UMFRAGEBRETT</span><span>FRAGE 1/3</span></div>
    <div class="ph-q px">Nenne eine Ausrede, warum man nicht ans Telefon gegangen ist</div>
    <ol class="ph-board">${slots.map((s) => `<li class="px ${s.length > 1 ? 'open' : ''}"><i>${s[0]}</i>${s.length > 1 ? `<span>${s[1]}</span><b>${s[2]}</b>` : ''}</li>`).join('')}</ol>
    <div class="ph-strip"><span>STRIKES <i class="on">X</i><i>X</i><i>X</i></span><span>TOPF <b>00052</b></span></div>
    <div class="ph-cue"><span>DU BIST VORNE</span><b class="blink">BUZZER FREI!</b></div>
    <div class="ph-buzz-wrap">
      <button class="ph-buzz px">BUZZ!</button>
      <div class="ph-timer"><div class="segs">${Array.from({ length: 12 }, (_, i) => `<i class="${i < 9 ? 'on' : ''}"></i>`).join('')}</div><b>12</b></div>
    </div>
    <div class="ph-team"></div>
  </div>`))
  const team = ph.querySelector('.ph-team')
  for (const p of RED) {
    const d = h(`<div class="${p.name === 'Anna' ? 'me' : ''}"><span>${p.name === 'Anna' ? 'DU' : p.name.toUpperCase()}</span></div>`)
    d.prepend(drawSprite(p.a, 'RED', 'idle', 3))
    team.append(d)
  }
  return ph
}

const view = new URLSearchParams(location.search).get('view') || 'board'
document.getElementById('root').append(view === 'lobby' ? tvLobby() : view === 'phone' ? phone() : tvBoard())
