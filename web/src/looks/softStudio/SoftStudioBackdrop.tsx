import { useMemo } from 'react'
import type { RoomView } from '@/generated/messages'
import { SHOTS, VIEW, type Shot } from '@/looks/studioRoom/studioRoom'
import { useAudience } from '@/looks/studioRoom/useAudience'
import { MovedGuest, guestsOnSofas } from './SoftGuests'
import { SoftStudio } from './SoftStudio'

/** The studio of Trickfilm behind a page; its camera pans to `shot`. */
export function SoftStudioBackdrop({ room, shot }: { room: RoomView; shot: Shot }) {
  const { teams, phase } = room
  const guests = useMemo(
    () =>
      phase === 'ROUND_BREAK' && shot === 'talk'
        ? guestsOnSofas(teams, (player, team) => <MovedGuest player={player} team={team} />)
        : [],
    [teams, phase, shot],
  )
  const reaction = useAudience()
  return (
    <div
      aria-hidden
      data-testid="look-backdrop"
      data-backdrop="animated"
      data-scene="studio"
      data-shot={shot}
      className="stage-backdrop soft-studio-backdrop"
    >
      <div className="soft-studio-screen">
        <SoftStudio
          camera={SHOTS[shot]}
          view={VIEW}
          seated={guests}
          applause={reaction !== undefined && reaction !== 'ooh'}
          ooh={reaction === 'ooh'}
          pace="pan"
        />
      </div>
    </div>
  )
}
