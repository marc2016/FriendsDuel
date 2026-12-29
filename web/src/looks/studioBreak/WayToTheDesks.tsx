import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import type { RoomView } from '@/generated/messages'
import { useWideScreen } from '@/lib/useWideScreen'
import { hostBeside } from '@/looks/host/hostWay'
import { useStage3dScene } from '@/looks/stage3d/stage3dContext'
import { BOTH_SOFAS, BreakPicture, ownSofa } from './BreakPicture'
import { WALK_MILLIS, WAY_BACK_MILLIS, type BreakPause } from './breakTimeline'
import { SofaCorner3d } from './SofaCorner3d'
import { sofaPlanToTheDesks } from './sofaPlan'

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
  const in3d = useStage3dScene('sofas')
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
      <div data-walking data-in-3d={in3d || undefined} className="break-scene sofa-greeting">
        {in3d && (
          <SofaCorner3d
            room={room}
            plan={sofaPlanToTheDesks(lastGuest, leftAt)}
            serverClockOffset={serverClockOffset}
          />
        )}
        <div
          className="break-set"
          style={{ '--view-width': view.width, '--view-height': view.height } as CSSProperties}
        >
          <div className="break-picture">
            {!in3d && (
              <BreakPicture
                room={room}
                pause={wayBack}
                view={view}
                serverClockOffset={serverClockOffset}
              />
            )}
          </div>
          <p className="break-bubble">Auf geht’s an die Pulte!</p>
        </div>
      </div>
    </section>
  )
}
