import { useMemo, type CSSProperties, type ReactNode } from 'react'
import { announcedIn } from '@/components/AnnouncementCard'
import { pauseSentence } from '@/components/PauseNotice'
import { ScoreSign } from '@/components/stage/ScoreSign'
import { useServerNow } from '@/connection/useServerNow'
import type { PauseView, RoomView, TeamView } from '@/generated/messages'
import { useWideScreen } from '@/lib/useWideScreen'
import { BOTH_SOFAS, BreakPicture, ownSofa, type BreakView } from '@/looks/studioBreak/BreakPicture'
import { breakSentence } from '@/looks/studioBreak/breakSentences'
import { wayToTheSofas } from '@/looks/studioBreak/breakTimeline'
import { SOFA, seatsOf } from '@/looks/studioRoom/studioRoom'
import { nameOfRoundType } from '@/rounds/roundTypes'

/**
 * The break (issue 222): while the evening is paused, everyone sits in the talk show corner and the
 * host fills the time. It lies above the page of the game, which stays as it is, so that nothing a
 * player has typed is lost. A phone shows the sofa of the own team, every other screen both.
 */
export function BreakScene({
  room,
  pause,
  serverClockOffset,
  ownTeam,
  top,
  bar,
}: {
  room: RoomView
  pause: PauseView
  serverClockOffset: number
  /** The team of the player whose device this is; the television has none. */
  ownTeam?: TeamView
  /** Stands above the scores, such as the room code on the television. */
  top?: ReactNode
  /** The bar at the bottom on the device of a player. */
  bar?: ReactNode
}) {
  const serverNow = useServerNow(serverClockOffset)
  const wide = useWideScreen()
  const ownId = ownTeam?.id
  const view = useMemo(() => (wide || !ownId ? BOTH_SOFAS : ownSofa(ownId)), [wide, ownId])
  const seated = wayToTheSofas(pause, serverNow) === 1

  return (
    <section
      aria-label="Pause"
      data-testid="break-scene"
      data-screen={ownTeam ? 'own' : 'tv'}
      data-walking={!seated || undefined}
      className="break-scene stage fixed inset-0 z-30"
    >
      <p role="status" className="sr-only">
        {pauseSentence(pause, room.teams)}
      </p>
      <div
        className="break-set"
        style={{ '--view-width': view.width, '--view-height': view.height } as CSSProperties}
      >
        <div className="break-picture">
          <BreakPicture
            room={room}
            pause={pause}
            view={view}
            serverClockOffset={serverClockOffset}
          />
          {seated && (
            <SeatNames teams={room.teams} view={view} ownTeam={wide ? undefined : ownId} />
          )}
          <p aria-hidden="true" className="break-sign">
            Pause
          </p>
        </div>
        <p data-testid="break-sentence" className="break-bubble">
          {breakSentence(room, pause, serverNow)}
        </p>
      </div>
      <header className="break-top">
        {top}
        <section aria-label="Punktestand" className="break-scores">
          {room.match!.scores.map((score) => (
            <ScoreSign key={score.team} score={score} />
          ))}
        </section>
      </header>
      <div className="break-bottom">
        <WhatGoesOn room={room} pause={pause} />
        {bar}
      </div>
    </section>
  )
}

/** The names below the sofas, each in the middle of its seat. */
function SeatNames({
  teams,
  view,
  ownTeam,
}: {
  teams: TeamView[]
  view: BreakView
  ownTeam?: string
}) {
  return (
    <ul aria-label="Auf den Sofas" className="break-seats">
      {teams
        .filter((team) => !ownTeam || team.id === ownTeam)
        .flatMap((team) => {
          const sofa = team.id === 'RED' ? SOFA.red : SOFA.blue
          const seats = seatsOf(team.players.length, sofa.left, sofa.width)
          return team.players.map((player, place) => (
            <li
              key={player.nickname}
              data-self={player.self || undefined}
              className="break-seat-name"
              style={{
                left: `${((seats[place] - view.shots.talk.x) / view.width) * 100}%`,
                width: `${((seats.length > 1 ? seats[1] - seats[0] : sofa.width) / view.width) * 100}%`,
                top: `${((104 - view.shots.talk.y) / view.height) * 100}%`,
              }}
            >
              {player.nickname}
            </li>
          ))
        })}
    </ul>
  )
}

function WhatGoesOn({ room, pause }: { room: RoomView; pause: PauseView }) {
  const match = room.match!
  const round = match.round
  const next = announcedIn(match)
  const players = room.teams.flatMap((team) => team.players)
  const admin = players.find((player) => player.admin)
  const secondsLeft =
    room.phase === 'ROUND' && round && round.timeLimitStart !== null && round.deadline !== null
      ? Math.max(0, Math.ceil((round.deadline - pause.since) / 1000))
      : undefined
  const who =
    pause.endsAt !== null
      ? 'Gleich geht’s weiter!'
      : admin?.self
        ? 'Alle warten auf dich.'
        : admin
          ? `${admin.nickname} macht gleich weiter.`
          : 'Gleich geht’s weiter.'
  const game =
    room.phase === 'ROUND' && round
      ? `${nameOfRoundType(room.roundTypes, round.roundType)}, Runde ${round.number} von ${round.count}`
      : next && `Als Nächstes: ${nameOfRoundType(room.roundTypes, next.roundType)}`

  return (
    <div data-testid="break-strip" className="break-strip">
      <p className="break-strip-title">Pause</p>
      <p>{who}</p>
      {game && (
        <p className="break-strip-game">
          {game}
          {secondsLeft !== undefined && (
            <span className="whitespace-nowrap">{`, noch ${secondsLeft} s`}</span>
          )}
        </p>
      )}
    </div>
  )
}
