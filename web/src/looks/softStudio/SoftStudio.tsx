import { memo, type CSSProperties, type ReactNode } from 'react'
import { WORLD, type Point } from '@/looks/studioRoom/studioRoom'
import { StudioAudience, StudioRoomBack, StudioSofaFronts } from './SoftStudioSet'

/** A figure in the studio, its feet at `at` in studio pixels, `size` times as large as in Pixel. */
export type StudioFigure = {
  id: string
  figure: ReactNode
  at: Point
  size: number
  walking?: boolean
}

export const HOST_SIZE = 1.25
const GUEST_SIZE = 1.35
const GUEST_WIDTH = 17

/** Guests are as large as their seats allow, so that a full sofa still shows every face. */
export function guestSize(seats: number[]) {
  return seats.length > 1 ? Math.min(GUEST_SIZE, (seats[1] - seats[0]) / GUEST_WIDTH) : GUEST_SIZE
}

type Pace =
  /** The camera pans to its next place. */
  | 'pan'
  /** Every place comes from a clock, many times a second. */
  | 'clock'
  /** Someone walks to a new place. */
  | 'walk'

/**
 * The studio of Trickfilm as a stage set in layers, seen through a camera that stands at `camera`
 * and shows `view`, all in studio pixels like the canvas of Pixel.
 */
export function SoftStudio({
  camera,
  view,
  seated = [],
  standing = [],
  applause = false,
  ooh = false,
  pace,
}: {
  camera: Point
  view: { width: number; height: number }
  seated?: StudioFigure[]
  standing?: StudioFigure[]
  applause?: boolean
  ooh?: boolean
  pace: Pace
}) {
  return (
    <div
      aria-hidden
      data-testid="soft-studio"
      data-pace={pace}
      data-applause={applause || undefined}
      data-ooh={ooh || undefined}
      className="soft-studio"
      style={
        {
          width: `${(WORLD.width / view.width) * 100}%`,
          height: `${(WORLD.height / view.height) * 100}%`,
          transform: `translate(${(-camera.x / WORLD.width) * 100}%, ${(-camera.y / WORLD.height) * 100}%)`,
          '--world-width': WORLD.width,
        } as CSSProperties
      }
    >
      <Back />
      {seated.map((figure) => (
        <Standing key={figure.id} {...figure} />
      ))}
      <Fronts />
      {standing.map((figure) => (
        <Standing key={figure.id} {...figure} onFoot />
      ))}
      <Audience />
    </div>
  )
}

// The set never changes, while the camera and the figures move many times a second.
const Back = memo(StudioRoomBack)
const Fronts = memo(StudioSofaFronts)
const Audience = memo(StudioAudience)

function Standing({ figure, at, size, walking, onFoot }: StudioFigure & { onFoot?: boolean }) {
  return (
    <div
      className="soft-studio-figure"
      data-on-foot={onFoot}
      data-walking={walking || undefined}
      style={{ '--x': at.x, '--y': at.y, '--size': size } as CSSProperties}
    >
      {figure}
    </div>
  )
}
