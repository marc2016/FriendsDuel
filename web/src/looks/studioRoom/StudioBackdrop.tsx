import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { AvatarMood } from '@/avatar/AvatarFigure'
import { useAvatarMood } from '@/avatar/moods'
import { pixelFigure, type DrawnLayer } from '@/avatar/pixel/pixelFigure'
import { announcedIn } from '@/components/AnnouncementCard'
import type { RoomView, Team } from '@/generated/messages'
import { useLook } from '@/looks/lookContext'
import { FinaleBackdrop } from '@/looks/stage3d/FinaleBackdrop'
import { Stage3dBackdrop } from '@/looks/stage3d/Stage3dBackdrop'
import { useStage3dCovered } from '@/looks/stage3d/covered'
import { useStage3dScene } from '@/looks/stage3d/stage3dContext'
import { sceneOf } from '@/looks/stage3d/stageState'
import { SoftStudioBackdrop } from '@/looks/softStudio/SoftStudioBackdrop'
import { prefersStillness } from '@/looks/studioRoom/stillness'
import {
  SHOTS,
  VIEW,
  cameraAt,
  paintStudio,
  type Point,
  type Shot,
} from '@/looks/studioRoom/studioRoom'
import { useAudience } from '@/looks/studioRoom/useAudience'

// Twelve pictures a second suit pixel art and spare the weak browsers of televisions.
const FRAME_SECONDS = 1 / 12
// Behind the page of a player it moves slower, which spares the battery of a phone.
const CALM_FRAME_SECONDS = 1 / 3

/** The talk show corner shows only while a round break has nothing for the wall of the game area. */
export function shotOf({ phase, match }: RoomView): Shot {
  if (phase === 'ROUND_BREAK') return announcedIn(match!) && !match!.pause?.intro ? 'game' : 'talk'
  return 'game'
}

type Moods = Record<string, AvatarMood>

function playersOf(room: RoomView, team: Team, shot: Shot) {
  if (room.phase !== 'ROUND_BREAK' || shot !== 'talk') return []
  return room.teams.find((each) => each.id === team)?.players ?? []
}

function seatedOf(room: RoomView, team: Team, shot: Shot, moods: Moods): DrawnLayer[][] {
  return playersOf(room, team, shot).map((player) =>
    pixelFigure(player.avatar, moods[player.nickname] ?? 'idle', team),
  )
}

// A guest on the sofa rejoices or grieves like a figure on a podium; it tells the studio its face.
function GuestMood({
  nickname,
  team,
  onMood,
}: {
  nickname: string
  team: Team
  onMood: (nickname: string, mood: AvatarMood) => void
}) {
  const mood = useAvatarMood(nickname, team)
  useEffect(() => onMood(nickname, mood), [nickname, mood, onMood])
  return null
}

// Figures fill with CSS variables, which a canvas does not know; the page tells their colours.
export function colourReader() {
  const known = new Map<string, string>()
  const style = getComputedStyle(document.documentElement)
  return (fill: string) => {
    const name = /^var\((--[\w-]+)\)$/.exec(fill)?.[1]
    if (!name) return fill
    let colour = known.get(name)
    if (colour === undefined) {
      colour = style.getPropertyValue(name).trim() || '#000'
      known.set(name, colour)
    }
    return colour
  }
}

/**
 * The TV studio as a room, with a camera that follows the phase of the room, in the art of the look.
 * `calm` draws it less often while nobody claps, and `shot` keeps the camera in one place.
 */
export function StudioBackdrop({
  room,
  calm = false,
  shot = shotOf(room),
  standings = false,
  serverClockOffset,
}: {
  room: RoomView
  calm?: boolean
  shot?: Shot
  /** The page shows the points of both teams, right after a game. */
  standings?: boolean
  serverClockOffset?: number
}) {
  const look = useLook()
  const scene = sceneOf(room, shot, standings)
  const drawn = useStage3dScene(scene)
  // There is one canvas for the 3D show. During the intro it belongs to the arrival, which lies
  // above the whole page, and later to the sofas while they lie above it.
  const covered = useStage3dCovered()
  if (useStage3dScene('arrival') && room.match?.pause?.intro) return null
  if (drawn && scene === 'finale') {
    return <FinaleBackdrop room={room} serverClockOffset={serverClockOffset} />
  }
  if (drawn) {
    if (covered) return null
    return (
      <Stage3dBackdrop
        scene={scene}
        room={room}
        standings={standings}
        serverClockOffset={serverClockOffset}
      />
    )
  }
  return look === 'animated' ? (
    <SoftStudioBackdrop room={room} shot={shot} />
  ) : (
    <PixelStudioBackdrop room={room} calm={calm} shot={shot} />
  )
}

function PixelStudioBackdrop({ room, calm, shot }: { room: RoomView; calm: boolean; shot: Shot }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [moods, setMoods] = useState<Moods>({})
  const tellMood = useCallback(
    (nickname: string, mood: AvatarMood) =>
      setMoods((known) => (known[nickname] === mood ? known : { ...known, [nickname]: mood })),
    [],
  )
  const seated = useMemo(
    () => ({ red: seatedOf(room, 'RED', shot, moods), blue: seatedOf(room, 'BLUE', shot, moods) }),
    [room, shot, moods],
  )
  const reaction = useAudience()
  const scene = useRef({ seated, reaction })
  useEffect(() => {
    scene.current = { seated, reaction }
  }, [seated, reaction])
  const camera = useRef<{ from: Point; to: Point; startedAt: number }>({
    from: SHOTS[shot],
    to: SHOTS[shot],
    startedAt: 0,
  })

  useEffect(() => {
    const now = performance.now() / 1000
    const move = camera.current
    if (move.to === SHOTS[shot]) return
    const from = prefersStillness()
      ? SHOTS[shot]
      : cameraAt(move.from, move.to, move.startedAt, now)
    camera.current = { from, to: SHOTS[shot], startedAt: now }
  }, [shot])

  useEffect(() => {
    const canvas = canvasRef.current
    // jsdom has no canvas and says so loudly; the tests check the drawing on their own canvas.
    const context = /jsdom/.test(navigator.userAgent) ? null : canvas?.getContext('2d')
    if (!canvas || !context) return
    const colourOf = colourReader()
    const still = prefersStillness()
    const opened = performance.now() / 1000
    let frame = 0
    let painted = -1
    const paint = (millis: number) => {
      const now = millis / 1000
      const { seated, reaction } = scene.current
      const applause = !still && reaction !== undefined && reaction !== 'ooh'
      const pause = calm && !applause ? CALM_FRAME_SECONDS : FRAME_SECONDS
      if (now - painted >= pause && !document.hidden) {
        painted = now
        const move = camera.current
        paintStudio(context, {
          camera: still ? move.to : cameraAt(move.from, move.to, move.startedAt, now),
          time: still ? 0 : now - opened,
          seated,
          applause,
          ooh: reaction === 'ooh',
          colourOf,
        })
      }
      frame = requestAnimationFrame(paint)
    }
    frame = requestAnimationFrame(paint)
    return () => cancelAnimationFrame(frame)
  }, [calm])

  return (
    <div
      aria-hidden
      data-testid="look-backdrop"
      data-backdrop="pixel"
      data-scene="studio"
      data-shot={shot}
      className="stage-backdrop pixel-studio-backdrop"
    >
      <canvas
        ref={canvasRef}
        data-testid="studio-canvas"
        width={VIEW.width * VIEW.scale}
        height={VIEW.height * VIEW.scale}
        className="pixel-studio-canvas"
      />
      <span data-testid="scanlines" className="pixel-scanlines" />
      {(['RED', 'BLUE'] as const).flatMap((team) =>
        playersOf(room, team, shot).map((player) => (
          <GuestMood
            key={player.nickname}
            nickname={player.nickname}
            team={team}
            onMood={tellMood}
          />
        )),
      )}
    </div>
  )
}
