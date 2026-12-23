import { HostFigure } from '@/looks/host/HostFigure'

/** The host between the two desks, with what he says in a bubble above him. */
export function SpeakingHost({ says, testId }: { says: string; testId?: string }) {
  return (
    <div data-testid={testId} className="speaking-host">
      <p className="speaking-host-bubble">{says}</p>
      <div className="speaking-host-figure">
        <HostFigure />
      </div>
    </div>
  )
}
