import '@fontsource/manrope/500.css'
import '@fontsource/manrope/700.css'
import '@fontsource/manrope/800.css'
import '@fontsource/saira-condensed/600.css'
import '@fontsource/saira-condensed/700.css'
import '@fontsource/saira-condensed/800.css'
import '../src/index.css'
import './mock.css'
import { createRoot } from 'react-dom/client'
import type { Avatar, Team } from '@/generated/messages'
import { AvatarFigure } from '@/avatar/AvatarFigure'
import { Logo } from '@/components/Logo'

type P = { name: string; team: Team; avatar: Avatar }
const A = (build: string, skin: string, hair: string, hairColour: string, top: string, topColour: string, extras: string[] = []) =>
  ({ build, skin, hair, hairColour, top, topColour, extras }) as unknown as Avatar
const RED: P[] = [
  { name: 'Anna', team: 'RED', avatar: A('MEDIUM', 'LIGHT', 'LONG', 'BROWN', 'DUNGAREES', 'NAVY', ['FRECKLES']) },
  { name: 'Carla', team: 'RED', avatar: A('SLIM', 'BROWN', 'AFRO', 'DARK_BROWN', 'HOODIE', 'PURPLE') },
  { name: 'Emil', team: 'RED', avatar: A('STURDY', 'BEIGE', 'CAP', 'BLOND', 'JACKET', 'ORANGE', ['SUNGLASSES']) },
]
const BLUE: P[] = [
  { name: 'Ben', team: 'BLUE', avatar: A('ROUND', 'TAN', 'SHORT', 'DARK_BROWN', 'SWEATER', 'TEAL', ['BEARD']) },
  { name: 'Dennis', team: 'BLUE', avatar: A('MEDIUM', 'PORCELAIN', 'TOP_HAT', 'GREY', 'TEE', 'WHITE', ['GLASSES']) },
  { name: 'Fiona', team: 'BLUE', avatar: A('SLIM', 'DEEP', 'BUN', 'PINK', 'STRIPES', 'GOLD') },
]

function Fig({ p, lead }: { p: P; lead?: boolean }) {
  return (
    <div className={`fig ${lead ? 'lead' : ''}`}>
      <div className="fig-svg"><AvatarFigure avatar={p.avatar} team={p.team} name={p.name} /></div>
      <div className="fig-name">{p.name}</div>
    </div>
  )
}

function Stage({ children }: { children: React.ReactNode }) {
  return (
    <div className="tv">
      <div className="bg"><div className="wall" /><div className="wall-glow" /><div className="beam b1" /><div className="beam b2" /><div className="beam b3" /><div className="floor" /><div className="wash red" /><div className="wash blue" /></div>
      {children}
    </div>
  )
}

function Header({ room = 'H9X4K', center, noLogo }: { room?: string; center?: React.ReactNode; noLogo?: boolean }) {
  return (
    <header className="hdr">
      <div className="hdr-logo">{!noLogo && <Logo shape="full" className="text-[64px]" />}</div>
      <div className="hdr-center">{center}</div>
      <div className="hdr-room"><span>Raum</span><b>{room}</b></div>
    </header>
  )
}

function TeamSide({ team, players, score, lead }: { team: 'red' | 'blue'; players: P[]; score?: number; lead?: string }) {
  return (
    <section className={`side ${team}`}>
      <div className="figs">{players.map((p) => <Fig key={p.name} p={p} lead={p.name === lead} />)}</div>
      <div className="riser" />
      <div className="plate">
        <span className="plate-name">{team === 'red' ? 'Rot' : 'Blau'}</span>
        {score !== undefined ? <span className="plate-score">{score}</span> : <span className="plate-count">{players.length} Spieler</span>}
      </div>
    </section>
  )
}

function Board() {
  const slots: ([number, string, number] | [number])[] = [[1, 'Akku leer', 34], [2], [3, 'Unter der Dusche', 18], [4], [5], [6]]
  return (
    <ol className="board">
      {slots.map((s) => (
        <li key={s[0]} className={s.length > 1 ? 'tile open' : 'tile'}>
          <span className="tile-no">{s[0]}</span>
          {s.length > 1 && <><span className="tile-text">{s[1]}</span><span className="tile-pts">{s[2]}</span></>}
        </li>
      ))}
    </ol>
  )
}

function TvBoard() {
  return (
    <Stage>
      <Header center={<><span className="kicker">Runde 2 von 5</span><span className="hdr-title">Umfragebrett</span></>} />
      <TeamSide team="red" players={RED} score={120} lead="Anna" />
      <TeamSide team="blue" players={BLUE} score={85} lead="Ben" />
      <main className="center">
        <div className="q-meta"><span>Frage 1 / 3</span><span className="duel"><em className="r">Anna</em> vs <em className="b">Ben</em></span><span className="live">● Buzzer frei</span></div>
        <div className="q-card"><p>Nenne eine Ausrede, warum man nicht ans Telefon gegangen ist</p></div>
        <Board />
        <div className="status">
          <div className="strikes"><span className="lbl">Strikes</span><i className="on">✕</i><i>✕</i><i>✕</i></div>
          <div className="pot"><span className="lbl">Topf</span><b>52</b></div>
          <div className="timer"><span className="lbl">Zeit</span><div className="bar"><div style={{ width: '72%' }} /></div><b>12</b></div>
        </div>
      </main>
    </Stage>
  )
}

function TvLobby() {
  return (
    <Stage>
      <Header noLogo center={<><span className="kicker">Heute Abend</span><span className="hdr-title">Gleich geht&apos;s los</span></>} />
      <TeamSide team="red" players={RED} />
      <TeamSide team="blue" players={BLUE} />
      <main className="center lobby">
        <div className="lobby-logo"><Logo shape="full" className="text-[150px]" /></div>
        <div className="join">
          <div className="join-steps">
            <div><b>1</b>Handy zücken</div>
            <div><b>2</b>Seite öffnen</div>
            <div><b>3</b>Code eingeben</div>
          </div>
          <div className="join-code">{'H9X4K'.split('').map((c, i) => <span key={i}>{c}</span>)}</div>
          <div className="join-url">game.friendsduel.de/r/H9X4K</div>
        </div>
        <div className="lobby-hint">Wartet auf den Raum-Admin · 6 Spieler bereit</div>
      </main>
    </Stage>
  )
}

function Phone() {
  return (
    <div className="ph">
      <div className="ph-bg" />
      <div className="ph-top">
        <div className="ph-score"><div className="r"><span>Rot</span><b>120</b></div><div className="b"><span>Blau</span><b>85</b></div></div>
        <button className="ph-icon" aria-label="Menü"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg></button>
      </div>
      <div className="ph-meta"><span>Runde 2/5 · Umfragebrett</span><span>Frage 1/3</span></div>
      <div className="ph-q">Nenne eine Ausrede, warum man nicht ans Telefon gegangen ist</div>
      <ol className="ph-board">
        {[[1, 'Akku leer', 34], [4], [2], [5], [3, 'Dusche', 18], [6]].map((s) => (
          <li key={s[0] as number} className={s.length > 1 ? 'open' : ''}><i>{s[0]}</i>{s.length > 1 && <><span>{s[1]}</span><b>{s[2]}</b></>}</li>
        ))}
      </ol>
      <div className="ph-strip"><span>Strikes <i className="on">✕</i><i>✕</i><i>✕</i></span><span>Topf <b>52</b></span></div>
      <div className="ph-cue"><span>Du bist vorne</span><b>Buzzer frei</b></div>
      <div className="ph-buzz-wrap">
        <svg className="ph-ring" viewBox="0 0 300 300"><circle cx="150" cy="150" r="140" /><circle cx="150" cy="150" r="140" className="left" /></svg>
        <button className="ph-buzz">Buzzer</button>
        <div className="ph-secs">12</div>
      </div>
      <div className="ph-team">
        {RED.map((p) => <div key={p.name} className={p.name === 'Anna' ? 'me' : ''}><div className="mini"><AvatarFigure avatar={p.avatar} team="RED" name={p.name} /></div><span>{p.name === 'Anna' ? 'Du' : p.name}</span></div>)}
      </div>
    </div>
  )
}

const screen = location.hash.slice(1)
createRoot(document.getElementById('root')!).render(screen === 'phone' ? <Phone /> : screen === 'lobby' ? <TvLobby /> : <TvBoard />)
