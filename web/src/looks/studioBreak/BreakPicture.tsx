import { useCallback, useMemo } from 'react'
import { pixelFigure } from '@/avatar/pixel/pixelFigure'
import type { RoomView, Team } from '@/generated/messages'
import { hostFigure } from '@/looks/host/hostFigure'
import { useLook } from '@/looks/lookContext'
import { SoftBreakPicture } from '@/looks/softStudio/SoftBreakPicture'
import { SHOTS, VIEW, paintStudio, type Point } from '@/looks/studioRoom/studioRoom'
import { useStudioCanvas, type PaintStudio } from '@/looks/studioRoom/useStudioCanvas'
import { breakCamera, walkersOf, wayToTheSofas, type BreakPause } from './breakTimeline'
import { hostInTheBreak } from './interview'

const HOST = hostFigure()

export type BreakView = {
  /** What the camera shows, in studio pixels. */
  width: number
  height: number
  shots: { talk: Point; game: Point }
  hostGoal: number
  /** The upper edge of a close-up: the head of the guest is below the scores, the host in sight. */
  closeUpTop: number
}

/** Both sofas, for every screen but a phone. */
export const BOTH_SOFAS: BreakView = {
  ...VIEW,
  // The camera stays at the height of the corner, so that everyone on foot is in the picture.
  shots: { talk: SHOTS.talk, game: { x: SHOTS.game.x, y: SHOTS.talk.y } },
  hostGoal: 100,
  closeUpTop: 57,
}

/** The sofa of the own team, for a phone. */
export function ownSofa(team: Team): BreakView {
  const left = team === 'RED' ? 23 : 147
  return {
    width: 130,
    height: 145,
    shots: { talk: { x: left, y: 30 }, game: { x: team === 'RED' ? 350 : 470, y: 30 } },
    hostGoal: left + (team === 'RED' ? 105 : 25),
    closeUpTop: 51,
  }
}

type BreakPictureProps = {
  room: RoomView
  pause: BreakPause
  view: BreakView
  serverClockOffset: number
}

/** The talk show corner during a break, with everyone walking there and back, in the art of the look. */
export function BreakPicture(props: BreakPictureProps) {
  return useLook() === 'animated' ? (
    <SoftBreakPicture {...props} />
  ) : (
    <PixelBreakPicture {...props} />
  )
}

function PixelBreakPicture({ room, pause, view, serverClockOffset }: BreakPictureProps) {
  const figures = useMemo(() => {
    const of = (team: Team) =>
      (room.teams.find((each) => each.id === team)?.players ?? []).map((player) =>
        pixelFigure(player.avatar, 'idle', team),
      )
    return { red: of('RED'), blue: of('BLUE') }
  }, [room.teams])

  const paint = useCallback<PaintStudio>(
    (context, { still, colourOf }) => {
      const serverNow = Date.now() + serverClockOffset
      const way = still ? 1 : wayToTheSofas(pause, serverNow)
      const seated = way === 1
      const walking = way > 0 && way < 1
      const onFoot = (side: 'red' | 'blue') =>
        walkersOf(side, figures[side].length, way).map((at, place) => ({
          figure: figures[side][place],
          at,
          walking,
        }))
      paintStudio(context, {
        camera: still ? view.shots.talk : breakCamera(pause, view.shots, serverNow),
        time: still ? 0 : (serverNow - pause.since) / 1000,
        seated: seated ? figures : { red: [], blue: [] },
        standing: [
          ...(seated ? [] : [...onFoot('red'), ...onFoot('blue')]),
          { figure: HOST, ...hostInTheBreak(room, pause, view, serverNow, still) },
        ],
        applause: false,
        colourOf,
      })
    },
    [figures, room, pause, view, serverClockOffset],
  )
  const canvasRef = useStudioCanvas(paint)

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
