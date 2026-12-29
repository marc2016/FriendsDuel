import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import type { RoomView, TeamView } from '@/generated/messages'
import { useCoverStage3d } from '@/looks/stage3d/covered'
import { onStage3d } from '@/looks/stage3d/engine'
import { Stage3dBackdrop } from '@/looks/stage3d/Stage3dBackdrop'
import { widthOfNames, type SofaPlaces } from './sofaPlaces'
import type { SofaPlan } from './sofaPlan'

/** The sofa corner drawn by Godot (issue 427), behind the texts of the scene that contains it. */
export function SofaCorner3d({
  room,
  plan,
  serverClockOffset,
}: {
  room: RoomView
  plan: SofaPlan
  serverClockOffset: number
}) {
  useCoverStage3d()
  // The page works out the plan several times a second, but Godot only needs a new one.
  const written = JSON.stringify(plan)
  const props = useMemo(() => JSON.parse(written) as Record<string, unknown>, [written])
  return (
    <Stage3dBackdrop
      scene="sofas"
      room={room}
      serverClockOffset={serverClockOffset}
      props={props}
    />
  )
}

/** Where Godot shows the guests and the host just now; undefined until it has told. */
export function useSofaPlaces() {
  const [places, setPlaces] = useState<SofaPlaces>()
  useEffect(() => onStage3d<SofaPlaces>('sofaPlaces', setPlaces), [])
  return places
}

/** The names below the guests; the own name or `highlighted` glows. */
export function SeatNames3d({
  teams,
  places,
  highlighted,
}: {
  teams: TeamView[]
  places: SofaPlaces
  highlighted?: string
}) {
  const players = teams.flatMap((team) => team.players)
  const maxWidth = `${widthOfNames(Object.values(places.names)) * 100}%`
  return (
    <ul aria-label="Auf den Sofas" className="break-seats">
      {players.map(({ nickname, self }) => {
        const at = places.names[nickname]
        const style: CSSProperties | undefined = at && {
          left: `${at[0] * 100}%`,
          top: `${at[1] * 100}%`,
          maxWidth,
        }
        return (
          <li
            key={nickname}
            data-self={self || undefined}
            data-highlighted={
              (highlighted === undefined ? self : nickname === highlighted) || undefined
            }
            className={at ? 'break-seat-name' : 'sr-only'}
            style={style}
          >
            {nickname}
          </li>
        )
      })}
    </ul>
  )
}
