const { drawSprite, drawStage } = window.Pixel

// Bot-Figur: gleiches 16er-Raster wie die Menschen, nur Rechtecke, nichts Rundes.
const BOT = [
  '.......OO.......',
  '.......AO.......',
  '....OOOOOOOO....',
  '...OMMMMMMMMO...',
  '...OMVVVVVVMO...',
  '...OMVEVVEVMO...',
  '...OMVVVVVVMO...',
  '...OMMMMMMMMO...',
  '...OMMGGGGMMO...',
  '....OOOMMOOO....',
  '....OKKKKKKO....',
  '...OMKKKKKKMO...',
  '..OMMMKLLKMMMO..',
  '..OMMMKLLKMMMO..',
  '.OMOMMMMMMMMOMO.',
  '.OMOMMMMMMMMOMO.',
  '.OOOMMMMMMMMOOO.',
  '...OPPPPPPPPO...',
  '...OPPPOOPPPO...',
  '...OPPO..OPPO...',
  '...OPPO..OPPO...',
  '..OBBBO..OBBBO..',
  '..OOOOO..OOOOO..',
  '................',
]
const TEAMC = { RED: ['#ff3b4f', '#b8182c'], BLUE: ['#2fa8ff', '#0f5fa6'] }
function drawBot(team, px, eye = '#3ee07a') {
  const c = document.createElement('canvas'); c.width = 16; c.height = BOT.length
  const g = c.getContext('2d')
  const map = { O: '#0b0716', M: '#a49cd6', V: '#140c30', E: eye, A: '#ffd23f', G: '#5c4688', K: TEAMC[team][0], L: '#ffd23f', P: '#3d2d7a', B: '#0b0716' }
  BOT.forEach((row, y) => row.split('').forEach((ch, x) => { if (ch !== '.') { g.fillStyle = map[ch]; g.fillRect(x, y, 1, 1) } }))
  c.className = 'sprite'; c.style.width = 16 * px + 'px'; c.style.height = BOT.length * px + 'px'
  return c
}

const A = (hair, hairColour, skin, topColour, extras = []) => ({ hair, hairColour, skin, topColour, extras })
const RED = [
  { name: 'Anna', a: A('LONG', 'BROWN', 'LIGHT', 'NAVY') },
  { name: 'Carla', a: A('AFRO', 'DARK_BROWN', 'BROWN', 'PURPLE') },
  { name: 'Emil', a: A('CAP', 'BLOND', 'BEIGE', 'ORANGE', ['SUNGLASSES']) },
]
const BLUE = [
  { name: 'Ben', a: A('SHORT', 'DARK_BROWN', 'TAN', 'TEAL', ['BEARD']) },
  { name: 'Byte', bot: 'MITTEL' },
  { name: 'Pixel', bot: 'SCHWER' },
]

const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild }
const pad = (n) => String(n).padStart(5, '0')
function stage(el, w, hh, unit, opts) {
  const c = drawStage(w, hh, opts); c.className = 'stage-canvas'
  c.style.width = w * unit + 'px'; c.style.height = hh * unit + 'px'; el.prepend(c)
}
function side(team, players, { score, lead } = {}) {
  const el = h(`<section class="side ${team}"><div class="figs"></div><div class="riser px"></div>
    <div class="plate px"><span class="plate-name">${team === 'red' ? 'ROT' : 'BLAU'}</span>
    ${score !== undefined ? `<span class="plate-score">${pad(score)}</span>` : `<span class="plate-count">${players.length} SPIELER</span>`}</div></section>`)
  const figs = el.querySelector('.figs')
  for (const p of players) {
    const f = h(`<div class="fig ${p.bot ? 'bot' : ''} ${p.name === lead ? 'lead' : ''}"><div class="fig-name">${p.name.toUpperCase()}</div></div>`)
    if (p.bot) f.append(h(`<span class="bot-tag">BOT</span>`))
    f.insertBefore(p.bot ? drawBot(team === 'red' ? 'RED' : 'BLUE', 7) : drawSprite(p.a, team === 'red' ? 'RED' : 'BLUE', 'idle', 7), f.firstChild)
    figs.append(f)
  }
  return el
}
function header(center) {
  return h(`<header class="hdr"><div class="logo"><span class="l1">FRIENDS</span><span class="l2">DUEL</span></div>
    <div class="hdr-center">${center}</div><div class="hdr-room px"><span>RAUM</span><b>H9X4K</b></div></header>`)
}

function tvLobby() {
  const tv = h('<div class="tv lobby"></div>')
  stage(tv, 320, 180, 6, { horizon: 0.66, sunR: 44 })
  const hd = header('<span class="kicker">HEUTE ABEND</span><span class="hdr-title">GLEICH GEHT\'S LOS</span>')
  hd.querySelector('.logo').style.visibility = 'hidden'
  tv.append(hd, side('red', RED), side('blue', BLUE))
  tv.append(h(`<main class="center lobby">
    <div class="big-logo"><span class="l1">FRIENDS</span><span class="l2">DUEL</span></div>
    <div class="join px">
      <div class="join-steps"><div><b>1</b>HANDY ZÜCKEN</div><div><b>2</b>SEITE ÖFFNEN</div><div><b>3</b>CODE EINGEBEN</div></div>
      <div class="join-code">${'H9X4K'.split('').map((c) => `<span class="key px">${c}</span>`).join('')}</div>
      <div class="join-url">game.friendsduel.de/r/H9X4K</div>
    </div>
    <div class="press blink">&#9654; WARTET AUF DEN RAUM-ADMIN &#9664;</div>
    <div class="ready">4 SPIELER + 2 BOTS BEREIT</div>
  </main>`))
  return tv
}

function tvRound() {
  const tv = h('<div class="tv"></div>')
  stage(tv, 320, 180, 6, { horizon: 0.66 })
  tv.append(header('<span class="kicker">RUNDE 2 / 5</span><span class="hdr-title">UMFRAGEBRETT</span>'))
  tv.append(side('red', RED, { score: 120, lead: 'Anna' }), side('blue', BLUE, { score: 85, lead: 'Byte' }))
  const slots = [[1, 'Akku leer', 34], [2], [3, 'Unter der Dusche', 18], [4], [5], [6]]
  tv.append(h(`<main class="center">
    <div class="q-meta"><span>FRAGE 1/3</span><span class="duel"><em class="r">ANNA</em> VS <em class="b">BYTE</em></span><span class="live">BYTE HAT GEBUZZERT</span></div>
    <div class="q-card px"><p>Nenne eine Ausrede, warum man nicht ans Telefon gegangen ist</p></div>
    <ol class="board">${slots.map((s) => `<li class="tile px ${s.length > 1 ? 'open' : ''}"><span class="tile-no px">${s[0]}</span>${s.length > 1 ? `<span class="tile-text">${s[1]}</span><span class="tile-pts">${s[2]}</span>` : '<span class="tile-hidden"></span>'}</li>`).join('')}</ol>
    <div class="answer-in px"><span>BOT BYTE TIPPT</span><b>Im Kino gewesen</b></div>
  </main>`))
  return tv
}

function phoneAdmin(llm = false) {
  const ph = h('<div class="ph"></div>')
  if (llm) ph.style.height = '940px'
  stage(ph, 130, llm ? 314 : 282, 3, { horizon: 0.86, sunR: 30 })
  const rows = [['red', 'Anna', 'DU · RAUM-ADMIN'], ['red', 'Carla', ''], ['red', 'Emil', ''], ['blue', 'Ben', ''], ['blue', 'Byte', 'BOT · MITTEL', 1], llm ? ['blue', 'Pixel', 'KI-BOT · QUIZ-ASS', 1] : ['blue', 'Pixel', 'BOT · SCHWER', 1]]
  const ui = h(`<div class="ph-ui">
    <div class="ph-h">MITSPIELER</div>
    <div class="ph-sub">Raum H9X4K · 4 Spieler, 2 Bots</div>
    <div class="roster"></div>
    <div class="add px">
      <span class="t">+ BOT DAZUHOLEN</span>
      ${llm ? `<div class="seg four"><span>LEICHT</span><span>MITTEL</span><span>SCHWER</span><span class="on">KI</span></div>
      <div class="hint">Typ:</div>
      <div class="seg"><span class="on">QUIZ-ASS</span><span>SPASSVOGEL</span><span>BLUFFER</span></div>` : `<div class="seg"><span>LEICHT</span><span class="on">MITTEL</span><span>SCHWER</span></div>`}
      <div class="seg"><span>ROT</span><span>BLAU</span><span class="on">AUTO</span></div>
      <div class="hint">Spielt mit in:</div>
      <div class="games"><span>Umfragebrett</span><span>Filmplakate</span><span>Schätzduell</span><span>Mehrheit gewinnt</span><span class="${llm ? '' : 'no'}">Wer bin ich?</span><span class="${llm ? '' : 'no'}">Undercover</span>${llm ? '<span>Stadt-Land-Fluss</span>' : ''}</div>
      <button class="btn px">BOT HINZUFÜGEN</button>
    </div>
  </div>`)
  const roster = ui.querySelector('.roster')
  for (const [team, name, sub, bot] of rows) {
    const r = h(`<div class="row px ${team}"><span class="nm">${name}${sub ? `<small>${sub}</small>` : ''}</span>${bot ? '<span class="x">X</span>' : ''}</div>`)
    r.prepend(bot ? drawBot(team === 'red' ? 'RED' : 'BLUE', 2) : drawSprite([...RED, ...BLUE].find((p) => p.name === name).a, team === 'red' ? 'RED' : 'BLUE', 'idle', 2))
    roster.append(r)
  }
  ph.append(ui)
  return ph
}

const view = new URLSearchParams(location.search).get('view') || 'lobby'
document.getElementById('root').append(view === 'admin' ? phoneAdmin() : view === 'admin-ki' ? phoneAdmin(true) : view === 'round' ? tvRound() : tvLobby())
