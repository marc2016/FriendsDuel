import { useEffect, useMemo, useState } from 'react'
import type { PauseView, RoomView, Team } from '@/generated/messages'
import { HostFigure } from '@/looks/host/HostFigure'
import type { BreakView } from '@/looks/studioBreak/BreakPicture'
import {
  WALK_MILLIS,
  breakCamera,
  hostAt,
  walkersOf,
  wayToTheSofas,
} from '@/looks/studioBreak/breakTimeline'
import { prefersStillness } from '@/looks/studioRoom/stillness'
import { Guest, guestsOnSofas } from './SoftGuests'
import { HOST_SIZE, SoftStudio } from './SoftStudio'

const FRAME_MILLIS = 1000 / 12
const HOST = <HostFigure />

/** The break in the studio of Trickfilm, with everyone walking to the sofas and back. */
export function SoftBreakPicture({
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
  const { teams } = room
  const guests = useMemo(
    () => guestsOnSofas(teams, (player, team) => <Guest player={player} team={team} />),
    [teams],
  )
  const serverNow = useWalkingClock(pause, serverClockOffset)
  const still = prefersStillness()
  const way = still ? 1 : wayToTheSofas(pause, serverNow)
  const seated = way === 1
  const walking = way > 0 && way < 1
  const placeOnTheWay = (team: Team) =>
    walkersOf(
      team === 'RED' ? 'red' : 'blue',
      teams.find(({ id }) => id === team)?.players.length ?? 0,
      way,
    )
  const walkers = teams.flatMap(({ id }) => placeOnTheWay(id))
  return (
    <SoftStudio
      pace="clock"
      camera={still ? view.shots.talk : breakCamera(pause, view.shots, serverNow)}
      view={view}
      seated={seated ? guests : []}
      standing={[
        ...(seated
          ? []
          : guests.map((guest, place) => ({ ...guest, at: walkers[place], walking }))),
        { id: 'host ', figure: HOST, at: hostAt(view.hostGoal, way), size: HOST_SIZE, walking },
      ]}
    />
  )
}

/** The time of the server, twelve times a second while someone walks, and at rest afterwards. */
function useWalkingClock({ since, endsAt }: PauseView, serverClockOffset: number) {
  const [serverNow, setServerNow] = useState(() => Date.now() + serverClockOffset)
  useEffect(() => {
    const ticking = setInterval(() => {
      const now = Date.now() + serverClockOffset
      setServerNow(now)
      if (now > (endsAt ?? since + WALK_MILLIS)) clearInterval(ticking)
    }, FRAME_MILLIS)
    return () => clearInterval(ticking)
  }, [since, endsAt, serverClockOffset])
  return serverNow
}
