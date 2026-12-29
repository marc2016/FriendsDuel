import type { ReactNode } from 'react'
import type { RoomView } from '@/generated/messages'
import { useMediaQuery } from '@/lib/useWideScreen'
import { LobbyHost } from './LobbyHost'
import { freeSeatsIn } from './lobbyLine'
import { ProgrammeWall } from './ProgrammeWall'
import { TeamPodium } from './TeamPodium'

/** The lobby on the TV: the programme on the wall, both teams at their desks, and the invitation. */
export function StudioLobby({ room, invitation }: { room: RoomView; invitation: ReactNode }) {
  const wide = useMediaQuery('(min-width: 100rem)')
  return (
    <div
      data-testid="studio-lobby"
      data-camera={wide ? 'wide' : 'close'}
      className="studio-round studio-lobby"
    >
      <div className="studio-teams">
        {room.teams.map((team) => (
          <div key={team.id} data-side={team.id} data-stage-part={team.id} className="studio-team">
            <TeamPodium
              team={team}
              size={wide ? 'desk' : 'tv'}
              freeSeats={freeSeatsIn(room, team.id)}
            />
          </div>
        ))}
      </div>
      {wide && (
        <div className="studio-host">
          <LobbyHost room={room} />
        </div>
      )}
      <div className="studio-middle">
        {invitation}
        <ProgrammeWall room={room} brief />
      </div>
    </div>
  )
}
