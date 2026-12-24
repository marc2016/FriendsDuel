import { useCallback, useMemo, useRef, type CSSProperties } from 'react'
import { pixelFigure } from '@/avatar/pixel/pixelFigure'
import type { GreetingView, Team, TeamView } from '@/generated/messages'
import { useWideScreen } from '@/lib/useWideScreen'
import { useLook } from '@/looks/lookContext'
import { arrivalsIn } from '@/looks/redCarpet/introTimeline'
import { SoftSofaPicture } from '@/looks/softStudio/SoftSofaPicture'
import { BOTH_SOFAS, ownSofa, type BreakView } from '@/looks/studioBreak/BreakPicture'
import { SeatNames } from '@/looks/studioBreak/SeatNames'
import { VIEW, paintStudio } from '@/looks/studioRoom/studioRoom'
import { useStudioCanvas, type PaintStudio } from '@/looks/studioRoom/useStudioCanvas'
import { NameBand, PlayerPanel } from './greetingParts'
import { greetingSentence } from './greetings'
import { hostFigure } from './hostFigure'
import { bubbleBeside, hostBeside, hostOnTheWay } from './hostWay'

const HOST = hostFigure()
const HOST_FLOOR = 140
const SOFA_OF = { RED: ownSofa('RED'), BLUE: ownSofa('BLUE') }

export type GreetingSceneProps = {
  greeting: GreetingView
  teams: TeamView[]
  waving?: boolean
  viewerNickname?: string
  onWave?: () => void
}

/**
 * The greeting in the talk show corner (issue 240): everyone sits on the sofas and the host walks
 * from guest to guest. A phone shows the sofa of the greeted guest, every other screen both.
 */
export function GreetingScene({
  greeting,
  teams,
  waving = false,
  viewerNickname,
  onWave,
}: GreetingSceneProps) {
  const wide = useWideScreen()
  const guest = arrivalsIn(teams).find(({ nickname }) => nickname === greeting.nickname)
  const host = hostBeside(teams, greeting.nickname)
  if (!guest || host === undefined) {
    return null
  }
  const view = wide ? BOTH_SOFAS : SOFA_OF[guest.team]
  return (
    <div data-testid="greeting-scene" data-place="sofas" className="break-scene sofa-greeting">
      <div
        className="break-set"
        style={{ '--view-width': view.width, '--view-height': view.height } as CSSProperties}
      >
        <div className="break-picture">
          <SofaPicture
            teams={teams}
            view={view}
            host={host}
            waving={waving ? guest.nickname : undefined}
          />
          <SeatNames
            teams={teams}
            view={view}
            onlyTeam={wide ? undefined : guest.team}
            highlighted={guest.nickname}
          />
          {/* The picture shows both figures; screen readers hear who they are. */}
          <span role="img" aria-label="Moderator" className="sr-only" />
          <span
            role="img"
            aria-label={guest.nickname}
            data-mood={waving ? 'happy' : 'idle'}
            className="sr-only"
          />
        </div>
        <p
          data-testid="speech-bubble"
          className="break-bubble"
          style={wide ? bubbleBeside(host, view) : undefined}
        >
          {greetingSentence(greeting.sentence, guest.nickname, guest.teamName)}
        </p>
      </div>
      <div className="sofa-greeting-band">
        <NameBand guest={guest} />
      </div>
      {viewerNickname !== undefined && (
        <div className="sofa-greeting-turn">
          <PlayerPanel greeted={guest.nickname} viewerNickname={viewerNickname} onWave={onWave} />
        </div>
      )}
    </div>
  )
}

type SofaPictureProps = {
  teams: TeamView[]
  view: BreakView
  host: number
  waving?: string
}

function SofaPicture(props: SofaPictureProps) {
  return useLook() === 'animated' ? <SoftSofaPicture {...props} /> : <PixelSofaPicture {...props} />
}

function PixelSofaPicture({ teams, view, host, waving }: SofaPictureProps) {
  const seated = useMemo(() => {
    const of = (id: Team) =>
      (teams.find((team) => team.id === id)?.players ?? []).map((player) =>
        pixelFigure(player.avatar, player.nickname === waving ? 'happy' : 'idle', id),
      )
    return { red: of('RED'), blue: of('BLUE') }
  }, [teams, waving])
  const way = useRef({ from: host, to: host, startedAt: 0 })

  const paint = useCallback<PaintStudio>(
    (context, { now, still, colourOf }) => {
      if (way.current.to !== host) {
        const { from, to, startedAt } = way.current
        way.current = { from: hostOnTheWay(from, to, startedAt, now).x, to: host, startedAt: now }
      }
      const { from, to, startedAt } = way.current
      const { x, walking } = still
        ? { x: host, walking: false }
        : hostOnTheWay(from, to, startedAt, now)
      paintStudio(context, {
        camera: view.shots.talk,
        time: still ? 0 : now,
        seated,
        standing: [{ figure: HOST, at: { x, y: HOST_FLOOR }, walking }],
        applause: !still && waving !== undefined,
        colourOf,
      })
    },
    [seated, view, host, waving],
  )
  const canvasRef = useStudioCanvas(paint)

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="greeting-canvas"
      width={view.width * VIEW.scale}
      height={view.height * VIEW.scale}
      className="break-canvas"
    />
  )
}
