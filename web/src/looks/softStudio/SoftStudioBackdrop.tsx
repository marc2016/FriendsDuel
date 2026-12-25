import { useMemo } from 'react'
import { usePlayingShowMoment } from '@/connection/showMoments'
import type { RoomView } from '@/generated/messages'
import {
  APPLAUSE_SECONDS,
  FINAL_APPLAUSE_SECONDS,
  SHOTS,
  VIEW,
  type Shot,
} from '@/looks/studioRoom/studioRoom'
import { HANDOVER_MILLIS, celebrationDelay } from '@/looks/trophy/handover'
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
  const scored = usePlayingShowMoment(
    ({ type }) => type === 'scoreChanged',
    APPLAUSE_SECONDS * 1000,
  )
  const finished = usePlayingShowMoment(
    ({ type }) => type === 'eveningFinished',
    HANDOVER_MILLIS + FINAL_APPLAUSE_SECONDS * 1000,
  )
  const handingOver = usePlayingShowMoment(
    (moment) => moment.type === 'eveningFinished' && celebrationDelay(moment) > 0,
    HANDOVER_MILLIS,
  )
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
          applause={(scored ?? (handingOver ? undefined : finished)) !== undefined}
          pace="pan"
        />
      </div>
    </div>
  )
}
