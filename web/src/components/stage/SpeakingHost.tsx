import { HostFigure } from '@/looks/host/HostFigure'
import type { TrophyFor } from '@/looks/trophy/trophy'

/** The host between the two desks, with what he says in a bubble above him. */
export function SpeakingHost({
  says,
  testId,
  trophy,
}: {
  says: string
  testId?: string
  trophy?: TrophyFor
}) {
  return (
    <div data-testid={testId} className="speaking-host">
      <p className="speaking-host-bubble">{says}</p>
      <div data-stage-part="host" className="speaking-host-figure">
        <HostFigure trophy={trophy} />
      </div>
    </div>
  )
}
