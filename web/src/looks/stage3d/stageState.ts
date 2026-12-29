import type { AvatarMood } from '@/avatar/AvatarFigure'
import { announcedIn, readinessIn } from '@/components/AnnouncementCard'
import { freeSeatsIn } from '@/components/stage/lobbyLine'
import type { RoomView, Team } from '@/generated/messages'
import { spotlitIn } from '@/lib/atTurn'
import { playersOf } from '@/lib/roomAboveHeads'
import { viewerIn } from '@/lib/viewer'
import type { Shot } from '@/looks/studioRoom/studioRoom'
import type { AudienceReaction } from '@/rounds/audience'
import { ROUND_TYPE_BLOCKS, type FigureNotes } from '@/rounds/roundTypes'

/** The scenes of the show. Godot tells which of them it draws; the others stay in Trickfilm. */
export type SceneName = 'arrival' | 'lobby' | 'vote' | 'sofas' | 'studio' | 'standings' | 'finale'

/** Left, top, width and height as parts of the canvas. */
export type Place = [number, number, number, number]

export type StageLayout = {
  /** The canvas in pixels of the page. */
  width: number
  height: number
  wall?: Place
  teams: Partial<Record<Team, Place>>
  host?: Place
  /** What a game has marked with `data-stage-spot`, by its name. */
  spots: Record<string, Place>
}

export type StageDetail = Record<string, unknown>

/** All that Godot knows of the show, see stage3d/stage_set.gd. */
export type StageState = {
  scene: SceneName
  room: RoomView
  serverClockOffset: number
  /** The guest at this device, if it is not a television. */
  viewer?: string
  standings: boolean
  /** Reduced motion. */
  still: boolean
  layout: StageLayout
  /** Whether Godot draws the game on the wall or the page lays its own drawing over it. */
  wall: 'godot' | 'page'
  /** The places at the desks that wait for a player in the lobby. */
  free: Partial<Record<Team, number>>
  spotlit: string[]
  finished: Record<string, boolean>
  notes: FigureNotes
  moods: Record<string, AvatarMood>
  audience?: AudienceReaction
  /** What only this device knows of the game, such as a chosen place, see `useStage3dDetail`. */
  detail: StageDetail
  /** The control inside the wall that the keyboard is on. Its own frame is unseen there. */
  focus?: Place
  /** What the page adds for this scene alone. */
  props: Record<string, unknown>
}

export function sceneOf({ phase }: RoomView, shot: Shot, standings: boolean): SceneName {
  switch (phase) {
    case 'LOBBY':
      return 'lobby'
    case 'VOTE':
      return 'vote'
    case 'ROUND':
      return 'studio'
    case 'ROUND_BREAK':
      return standings ? 'standings' : shot === 'talk' ? 'sofas' : 'studio'
    default:
      return 'finale'
  }
}

/** The empty places in the lobby. */
export function freeIn(room: RoomView): StageState['free'] {
  if (room.phase !== 'LOBBY') return {}
  return { RED: freeSeatsIn(room, 'RED'), BLUE: freeSeatsIn(room, 'BLUE') }
}

/** What the figures at the desks show: who is at turn, who is done, and what stands above them. */
export function figuresIn(room: RoomView): Pick<StageState, 'spotlit' | 'finished' | 'notes'> {
  const round = room.phase === 'ROUND' ? room.match?.round : undefined
  if (!round) {
    const announced = room.phase === 'ROUND_BREAK' && announcedIn(room.match!)
    return { spotlit: [], finished: announced ? readinessIn(room) : {}, notes: {} }
  }
  const taskPanel = ROUND_TYPE_BLOCKS[round.roundType]?.taskPanel
  const finished = taskPanel?.finished?.(round.content) ?? {}
  // As on the pages: the lamps tell a player who is done, the television shows both.
  const onOwnScreen = viewerIn(room) !== undefined
  const lamps = Object.keys(finished).length > 0
  return {
    spotlit: onOwnScreen && lamps ? [] : spotlitIn(room),
    finished,
    notes: (onOwnScreen && taskPanel?.figures?.(round.content, playersOf(room.teams))) || {},
  }
}
