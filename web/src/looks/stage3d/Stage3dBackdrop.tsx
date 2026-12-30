import { useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { AvatarMood } from '@/avatar/AvatarFigure'
import { useAvatarMood } from '@/avatar/moods'
import { ShowMomentsContext } from '@/connection/showMoments'
import type { RoomView, Team } from '@/generated/messages'
import { useMediaQuery } from '@/lib/useWideScreen'
import { viewerIn } from '@/lib/viewer'
import { sendToStage3d, showStage3dIn, sizeStage3d, useStage3d } from '@/looks/stage3d/engine'
import { useDetailForStage3d } from '@/looks/stage3d/detail'
import { FrameRate } from '@/looks/stage3d/FrameRate'
import { layoutOf, placeIn } from '@/looks/stage3d/layout'
import {
  figuresIn,
  freeIn,
  type Place,
  type SceneName,
  type StageLayout,
} from '@/looks/stage3d/stageState'
import { useWritingIn3d } from '@/looks/stage3d/writing'
import { ROUND_TYPE_BLOCKS } from '@/rounds/roundTypes'
import { useAudience } from '@/looks/studioRoom/useAudience'

type Stage3dBackdropProps = {
  scene: SceneName
  room: RoomView
  serverClockOffset?: number
  standings?: boolean
  /** What Godot gets for this scene alone, as `state.props`. Keep the object while it is the same. */
  props?: Record<string, unknown>
}

const NOTHING = {}

/**
 * The canvas of the 3D show behind a page, for a scene of which `useStage3dScene` says that Godot
 * draws it. What Godot draws in its place stays on the page for screen readers, but unseen: see
 * stage3d.css, which goes by the two attributes set here.
 */
export function Stage3dBackdrop({
  scene,
  room,
  serverClockOffset = 0,
  standings = false,
  props = NOTHING,
}: Stage3dBackdropProps) {
  const place = useRef<HTMLDivElement>(null)
  const [layout, setLayout] = useState<StageLayout>()
  const [moods, setMoods] = useState<Record<string, AvatarMood>>({})
  const still = useMediaQuery('(prefers-reduced-motion: reduce)')
  const { games } = useStage3d()
  const audience = useAudience()
  const detail = useDetailForStage3d()
  const [focus, setFocus] = useState<Place>()
  const roundType = room.phase === 'ROUND' ? room.match?.round?.roundType : undefined
  const wall = roundType !== undefined && games.includes(roundType) ? 'godot' : 'page'
  useWritingIn3d(wall === 'godot')
  const pageAroundField =
    wall === 'godot' &&
    viewerIn(room) !== undefined &&
    ROUND_TYPE_BLOCKS[roundType!]?.taskPanel?.pageAroundField === true
  const tellMood = useCallback(
    (nickname: string, mood: AvatarMood) =>
      setMoods((known) => (known[nickname] === mood ? known : { ...known, [nickname]: mood })),
    [],
  )

  useLayoutEffect(() => showStage3dIn(place.current!), [])

  useLayoutEffect(() => {
    const { dataset } = document.documentElement
    dataset.stage3d = scene
    dataset.stage3dWall = pageAroundField ? 'field' : wall
    return () => {
      delete dataset.stage3d
      delete dataset.stage3dWall
    }
  }, [scene, wall, pageAroundField])

  // After every view of the room, and whenever something changes its size in between.
  useLayoutEffect(() => {
    const canvas = place.current!
    const stage = canvas.parentElement!
    const measure = () => {
      sizeStage3d()
      const next = layoutOf(stage, canvas.getBoundingClientRect())
      setLayout((known) => (JSON.stringify(known) === JSON.stringify(next) ? known : next))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(canvas)
    stage
      .querySelectorAll('[data-stage-part], [data-stage-spot]')
      .forEach((part) => observer.observe(part))
    // The host walks in from the side; his place counts once he stands.
    stage.addEventListener('animationend', measure)
    return () => {
      observer.disconnect()
      stage.removeEventListener('animationend', measure)
    }
  }, [room, scene, detail])

  // The frame around a focused control is as unseen as the control, so Godot draws one.
  useEffect(() => {
    const look = () => {
      const canvas = place.current!
      const active = document.activeElement
      const onWall = active?.closest('.studio-wall') && !active.closest('.studio-wall-head')
      const seen = onWall && active!.matches(':focus-visible')
      setFocus(seen ? placeIn(canvas.getBoundingClientRect(), active) : undefined)
    }
    // While the focus moves on, nothing has it for a moment.
    const lookSoon = () => queueMicrotask(() => place.current && look())
    document.addEventListener('focusin', look)
    document.addEventListener('focusout', lookSoon)
    return () => {
      document.removeEventListener('focusin', look)
      document.removeEventListener('focusout', lookSoon)
    }
  }, [])

  useEffect(() => {
    if (!layout) return
    sendToStage3d({
      type: 'state',
      state: {
        scene,
        room,
        serverClockOffset,
        viewer: viewerIn(room)?.nickname,
        standings,
        still,
        layout,
        wall,
        free: freeIn(room),
        ...figuresIn(room),
        moods,
        audience,
        detail,
        focus,
        props,
      },
    })
  }, [
    scene,
    room,
    serverClockOffset,
    standings,
    still,
    layout,
    wall,
    moods,
    audience,
    detail,
    focus,
    props,
  ])

  // The moments follow the view they belong to, each once.
  const moments = useContext(ShowMomentsContext)
  const lastPlayed = useRef(moments.at(-1)?.id ?? -1)
  useEffect(() => {
    for (const { id, moment } of moments) {
      if (id <= lastPlayed.current) continue
      lastPlayed.current = id
      sendToStage3d({ type: 'moment', moment })
    }
  }, [moments])

  return (
    <>
      <div
        ref={place}
        aria-hidden
        data-testid="look-backdrop"
        data-backdrop="show3d"
        data-scene={scene}
        className="stage-backdrop"
      />
      {room.teams.flatMap((team) =>
        team.players.map(({ nickname }) => (
          <FigureMood key={nickname} nickname={nickname} team={team.id} onMood={tellMood} />
        )),
      )}
      <FrameRate />
    </>
  )
}

function FigureMood({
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
