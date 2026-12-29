import { useMemo, type CSSProperties, type ReactNode } from 'react'
import { announcedIn } from '@/components/AnnouncementCard'
import { pauseSentence } from '@/components/PauseNotice'
import { ScoreSign } from '@/components/stage/ScoreSign'
import { useServerNow } from '@/connection/useServerNow'
import type { PauseView, RoomView, TeamView } from '@/generated/messages'
import { useWideScreen } from '@/lib/useWideScreen'
import { BOTH_SOFAS, BreakPicture, ownSofa } from '@/looks/studioBreak/BreakPicture'
import { SeatNames } from '@/looks/studioBreak/SeatNames'
import { NameBand } from '@/looks/host/greetingParts'
import { bubbleBeside } from '@/looks/host/hostWay'
import { breakLine } from '@/looks/studioBreak/breakSentences'
import { wayToTheSofas } from '@/looks/studioBreak/breakTimeline'
import { WHOLE_PICTURE, closeUpIn, hostGoalIn, zoomTo } from '@/looks/studioBreak/interview'
import { SeatNames3d, SofaCorner3d, useSofaPlaces } from '@/looks/studioBreak/SofaCorner3d'
import { bubbleAboveTheHost, bubbleBesideTheHost } from '@/looks/studioBreak/sofaPlaces'
import { sofaPlanOfTheBreak } from '@/looks/studioBreak/sofaPlan'
import { useStage3dScene } from '@/looks/stage3d/stage3dContext'
import { nameOfRoundType } from '@/rounds/roundTypes'

/**
 * The break (issue 222): while the evening is paused, everyone sits in the talk show corner and the
 * host fills the time. The camera goes close to a guest whom the host asks (issue 198). It lies above the page of the game, which stays as it is, so that nothing a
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
  const in3d = useStage3dScene('sofas')
  const places = useSofaPlaces()
  const wide = useWideScreen()
  const ownId = ownTeam?.id
  const view = useMemo(() => (wide || !ownId ? BOTH_SOFAS : ownSofa(ownId)), [wide, ownId])
  const seated = wayToTheSofas(pause, serverNow) === 1
  const closeUp = seated ? closeUpIn(room, pause, view, serverNow) : undefined
  const shown = closeUp?.shown ?? WHOLE_PICTURE
  const bubblePlace =
    wide && seated ? bubbleBeside(hostGoalIn(room, pause, view, serverNow), view, shown) : undefined
  const bubbleStyle =
    in3d && seated && places
      ? closeUp
        ? bubbleBesideTheHost(places, closeUp.guest.nickname)
        : bubbleAboveTheHost(places, true)
      : bubblePlace

  return (
    <section
      aria-label="Pause"
      data-testid="break-scene"
      data-screen={ownTeam ? 'own' : 'tv'}
      data-walking={!seated || undefined}
      data-close-up={closeUp?.guest.nickname}
      data-in-3d={in3d || undefined}
      className="break-scene stage fixed inset-0 z-30"
    >
      {in3d && (
        <SofaCorner3d
          room={room}
          plan={sofaPlanOfTheBreak(room, pause, serverNow)}
          serverClockOffset={serverClockOffset}
        />
      )}
      <p role="status" className="sr-only">
        {pauseSentence(pause, room.teams)}
      </p>
      <div
        className="break-set"
        style={{ '--view-width': view.width, '--view-height': view.height } as CSSProperties}
      >
        <div className="break-picture">
          {in3d ? (
            seated && !closeUp && places && <SeatNames3d teams={room.teams} places={places} />
          ) : (
            <div className="break-camera" style={{ transform: zoomTo(shown) }}>
              <BreakPicture
                room={room}
                pause={pause}
                view={view}
                serverClockOffset={serverClockOffset}
              />
              {/* The name band tells who is in the close-up, except on a phone, which has no room. */}
              {seated && !(closeUp && wide) && (
                <SeatNames
                  teams={room.teams}
                  view={view}
                  onlyTeam={wide ? undefined : ownId}
                  highlighted={closeUp?.guest.nickname}
                />
              )}
            </div>
          )}
          <p aria-hidden="true" className="break-sign">
            Pause
          </p>
        </div>
        <p data-testid="break-sentence" className="break-bubble" style={bubbleStyle}>
          {breakLine(room, pause, serverNow).says}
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
        {closeUp && wide && (
          // On the side of the speech bubble, so that it does not cover the host.
          <div className="break-name-band" data-end={'left' in bubbleStyle! || undefined}>
            <NameBand guest={closeUp.guest} label="Im Interview" />
          </div>
        )}
        <WhatGoesOn room={room} pause={pause} />
        {bar}
      </div>
    </section>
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
