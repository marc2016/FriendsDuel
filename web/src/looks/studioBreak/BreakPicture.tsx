import { useEffect, useMemo, useRef } from 'react'
import { pixelFigure } from '@/avatar/pixel/pixelFigure'
import type { PauseView, RoomView, Team } from '@/generated/messages'
import { hostFigure } from '@/looks/host/hostFigure'
import { colourReader, prefersStillness } from '@/looks/studioRoom/StudioBackdrop'
import { SHOTS, VIEW, paintStudio, type Point } from '@/looks/studioRoom/studioRoom'
import { breakCamera, hostAt, walkersOf, wayToTheSofas } from './breakTimeline'

const FRAME_SECONDS = 1 / 12
const HOST = hostFigure()

export type BreakView = {
  /** What the camera shows, in studio pixels. */
  width: number
  height: number
  shots: { talk: Point; game: Point }
  hostGoal: number
}

/** Both sofas, for every screen but a phone. */
export const BOTH_SOFAS: BreakView = {
  ...VIEW,
  // The camera stays at the height of the corner, so that everyone on foot is in the picture.
  shots: { talk: SHOTS.talk, game: { x: SHOTS.game.x, y: SHOTS.talk.y } },
  hostGoal: 100,
}

/** The sofa of the own team, for a phone. */
export function ownSofa(team: Team): BreakView {
  const left = team === 'RED' ? 23 : 147
  return {
    width: 130,
    height: 145,
    shots: { talk: { x: left, y: 30 }, game: { x: team === 'RED' ? 350 : 470, y: 30 } },
    hostGoal: left + (team === 'RED' ? 105 : 25),
  }
}

/** The talk show corner during a break, with everyone walking there and back, on a canvas. */
export function BreakPicture({
  room,
  pause,
  view,
  serverClockOffset,
}: {
  room: RoomView
  pause: PauseView
  view: BreakView
  serverClockOffset: number
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const figures = useMemo(() => {
    const of = (team: Team) =>
      (room.teams.find((each) => each.id === team)?.players ?? []).map((player) =>
        pixelFigure(player.avatar, 'idle', team),
      )
    return { red: of('RED'), blue: of('BLUE') }
  }, [room.teams])
  const { since, endsAt } = pause

  useEffect(() => {
    const canvas = canvasRef.current
    // jsdom has no canvas and says so loudly; the tests check the drawing on their own canvas.
    const context = /jsdom/.test(navigator.userAgent) ? null : canvas?.getContext('2d')
    if (!canvas || !context) return
    const colourOf = colourReader()
    const still = prefersStillness()
    let frame = 0
    let painted = -1
    const paint = (millis: number) => {
      frame = requestAnimationFrame(paint)
      const now = millis / 1000
      if (now - painted < FRAME_SECONDS || document.hidden) return
      painted = now
      const serverNow = Date.now() + serverClockOffset
      const way = still ? 1 : wayToTheSofas({ since, endsAt }, serverNow)
      const seated = way === 1
      const walking = way > 0 && way < 1
      const onFoot = (side: 'red' | 'blue') =>
        walkersOf(side, figures[side].length, way).map((at, place) => ({
          figure: figures[side][place],
          at,
          walking,
        }))
      paintStudio(context, {
        camera: still ? view.shots.talk : breakCamera({ since, endsAt }, view.shots, serverNow),
        time: still ? 0 : (serverNow - since) / 1000,
        seated: seated ? figures : { red: [], blue: [] },
        standing: [
          ...(seated ? [] : [...onFoot('red'), ...onFoot('blue')]),
          { figure: HOST, at: hostAt(view.hostGoal, way), walking },
        ],
        applause: false,
        colourOf,
      })
    }
    frame = requestAnimationFrame(paint)
    return () => cancelAnimationFrame(frame)
  }, [figures, since, endsAt, view, serverClockOffset])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="break-canvas"
      width={view.width * VIEW.scale}
      height={view.height * VIEW.scale}
      className="break-canvas"
    />
  )
}
