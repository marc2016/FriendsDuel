import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import type { RoomView } from '@/generated/messages'
import { useWideScreen } from '@/lib/useWideScreen'
import { hostBeside } from '@/looks/host/hostWay'
import { BOTH_SOFAS, BreakPicture, ownSofa } from './BreakPicture'
import { WALK_MILLIS, WAY_BACK_MILLIS, type BreakPause } from './breakTimeline'

/**
 * After the greeting (issue 198) everyone stands up from the sofas and walks to the desks, together
 * with the host, who has just greeted `lastGuest`. It is the way back from a break.
 */
export function WayToTheDesks({
  room,
  lastGuest,
  serverClockOffset,
  onArrival,
}: {
  room: RoomView
  lastGuest: string
  serverClockOffset: number
  onArrival: () => void
}) {
  const wide = useWideScreen()
  const [leftAt] = useState(() => Date.now() + serverClockOffset)
  useEffect(() => {
    const arriving = setTimeout(onArrival, WAY_BACK_MILLIS)
    return () => clearTimeout(arriving)
  }, [onArrival])

  const { teams } = room
  const view = useMemo(() => {
    const team = teams.find(({ players }) => players.some((each) => each.nickname === lastGuest))
    const shown = wide || !team ? BOTH_SOFAS : ownSofa(team.id)
    return { ...shown, hostGoal: hostBeside(teams, lastGuest) ?? shown.hostGoal }
  }, [teams, lastGuest, wide])
  const wayBack = useMemo<BreakPause>(
    () => ({
      since: leftAt - WALK_MILLIS,
      endsAt: leftAt + WAY_BACK_MILLIS,
      missingTeams: [],
    }),
    [leftAt],
  )

  return (
    <section
      aria-label="Weg zu den Pulten"
      data-testid="way-to-the-desks"
      className="fixed inset-0 z-50 bg-background"
    >
      <div data-walking className="break-scene sofa-greeting">
        <div
          className="break-set"
          style={{ '--view-width': view.width, '--view-height': view.height } as CSSProperties}
        >
          <div className="break-picture">
            <BreakPicture
              room={room}
              pause={wayBack}
              view={view}
              serverClockOffset={serverClockOffset}
            />
          </div>
          <p className="break-bubble">Auf geht’s an die Pulte!</p>
        </div>
      </div>
    </section>
  )
}
