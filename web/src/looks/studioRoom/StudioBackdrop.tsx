import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { AvatarMood } from '@/avatar/AvatarFigure'
import { useAvatarMood } from '@/avatar/moods'
import { pixelFigure, type DrawnLayer } from '@/avatar/pixel/pixelFigure'
import { useLatestShowMoment } from '@/connection/showMoments'
import type { RoomView, Team } from '@/generated/messages'
import {
  SHOTS,
  VIEW,
  cameraAt,
  paintStudio,
  type Point,
  type Shot,
} from '@/looks/studioRoom/studioRoom'

export const APPLAUSE_SECONDS = 3.5
// Twelve pictures a second suit pixel art and spare the weak browsers of televisions.
const FRAME_SECONDS = 1 / 12

export function shotOf(phase: RoomView['phase']): Shot {
  return phase === 'ROUND' ? 'game' : 'talk'
}

function prefersStillness() {
  return typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false
}

type Moods = Record<string, AvatarMood>

function playersOf(room: RoomView, team: Team) {
  if (room.phase !== 'ROUND_BREAK') return []
  return room.teams.find((each) => each.id === team)?.players ?? []
}

function seatedOf(room: RoomView, team: Team, moods: Moods): DrawnLayer[][] {
  return playersOf(room, team).map((player) =>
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
function colourReader() {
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

/** The TV studio as a room, drawn on a canvas, with a camera that follows the phase of the room. */
export function StudioBackdrop({ room }: { room: RoomView }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const shot = shotOf(room.phase)
  const [moods, setMoods] = useState<Moods>({})
  const tellMood = useCallback(
    (nickname: string, mood: AvatarMood) =>
      setMoods((known) => (known[nickname] === mood ? known : { ...known, [nickname]: mood })),
    [],
  )
  const seated = useMemo(
    () => ({ red: seatedOf(room, 'RED', moods), blue: seatedOf(room, 'BLUE', moods) }),
    [room, moods],
  )
  const applauded = useLatestShowMoment((moment) => moment.type === 'scoreChanged')
  const scene = useRef({ seated, applauseUntil: 0 })
  useEffect(() => {
    scene.current.seated = seated
  }, [seated])
  const camera = useRef<{ from: Point; to: Point; startedAt: number }>({
    from: SHOTS[shot],
    to: SHOTS[shot],
    startedAt: 0,
  })

  useEffect(() => {
    if (applauded) scene.current.applauseUntil = performance.now() / 1000 + APPLAUSE_SECONDS
  }, [applauded])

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
      if (now - painted >= FRAME_SECONDS && !document.hidden) {
        painted = now
        const move = camera.current
        paintStudio(context, {
          camera: still ? move.to : cameraAt(move.from, move.to, move.startedAt, now),
          time: still ? 0 : now - opened,
          seated: scene.current.seated,
          applause: !still && now < scene.current.applauseUntil,
          colourOf,
        })
      }
      frame = requestAnimationFrame(paint)
    }
    frame = requestAnimationFrame(paint)
    return () => cancelAnimationFrame(frame)
  }, [])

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
        playersOf(room, team).map((player) => (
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
