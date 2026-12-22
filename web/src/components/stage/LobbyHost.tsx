import type { RoomView } from '@/generated/messages'
import { HostFigure } from '@/looks/host/HostFigure'
import { lobbyLine } from './lobbyLine'

/** The host between the two desks says in a bubble what the room is waiting for. */
export function LobbyHost({ room }: { room: RoomView }) {
  return (
    <div data-testid="lobby-host" className="lobby-host">
      <p className="lobby-host-bubble">{lobbyLine(room)}</p>
      <div aria-hidden="true" className="lobby-host-figure">
        <HostFigure />
      </div>
    </div>
  )
}
